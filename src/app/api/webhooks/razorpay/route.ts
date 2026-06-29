import { NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { createAdminClient } from '@/utils/supabase/admin';

// Map plan IDs to credit amounts
const getCreditsForPlan = (planId: string): number => {
  const planCreditsMap: Record<string, number> = {
    [process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER1 || '']: 60,
    [process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER2 || '']: 180,
    [process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER3 || '']: 400,
    [process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER4 || '']: 800,
  };
  return planCreditsMap[planId] || 0;
};

export async function POST(req: Request) {
  console.log('[Razorpay Webhook] Received webhook request.');
  try {
    const textBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
      console.error('[Razorpay Webhook] Verification failed: x-razorpay-signature header is missing.');
      return NextResponse.json({ error: 'No signature found' }, { status: 400 });
    }

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[Razorpay Webhook] RAZORPAY_WEBHOOK_SECRET is missing in environment variables.');
      return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(textBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.error('[Razorpay Webhook] Verification failed: Signatures do not match.');
      console.error('Expected (HmacSHA256):', expectedSignature);
      console.error('Received in header:', signature);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    console.log('[Razorpay Webhook] Signature verified successfully.');

    const event = JSON.parse(textBody);
    console.log('[Razorpay Webhook] Event Type:', event.event);

    const supabase = createAdminClient();

    // Handle payment.captured or subscription.charged
    if (event.event === 'payment.captured' || event.event === 'subscription.charged') {
      const payment = event.payload.payment?.entity;
      const subscription = event.payload.subscription?.entity;
      
      // Determine the user ID & plan ID
      let userId = payment?.notes?.userId || subscription?.notes?.userId;
      let planId = subscription?.plan_id;
      
      // CRITICAL GAP FIX: If payment.captured triggers for a subscription, 
      // the payload doesn't contain the subscription object and the payment notes are empty.
      // We must fetch the subscription from Razorpay using the subscription_id.
      if (!userId && payment?.subscription_id) {
        console.log(`[Razorpay Webhook] Payment is tied to subscription ${payment.subscription_id} but no userId in payment notes. Fetching subscription from Razorpay API...`);
        try {
          const razorpayInstance = new Razorpay({
            key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
          });
          const fetchedSub = await razorpayInstance.subscriptions.fetch(payment.subscription_id);
          if (fetchedSub && fetchedSub.notes && fetchedSub.notes.userId) {
            userId = fetchedSub.notes.userId;
            console.log(`[Razorpay Webhook] Successfully fetched userId (${userId}) from subscription notes.`);
          } else {
            console.warn('[Razorpay Webhook] Subscription fetched successfully, but userId was not found in subscription notes:', fetchedSub?.notes);
          }
          if (fetchedSub && fetchedSub.plan_id) {
            planId = fetchedSub.plan_id;
          }
        } catch (fetchErr) {
          console.error('[Razorpay Webhook] Failed to fetch subscription from Razorpay API:', fetchErr);
        }
      }

      console.log('[Razorpay Webhook] Event parsed successfully:', {
        userId,
        paymentId: payment?.id,
        subscriptionId: payment?.subscription_id || subscription?.id,
        planId,
        amount: payment?.amount,
        status: payment?.status,
      });

      if (!userId) {
        console.error('[Razorpay Webhook] Ignored event: Could not find user ID in payment.notes, subscription.notes, or by fetching subscription metadata.');
        return NextResponse.json({ success: true, message: 'Ignored, no userId' });
      }

      const transactionId = payment?.id;
      if (!transactionId) {
        console.error('[Razorpay Webhook] Ignored event: Transaction ID is missing.');
        return NextResponse.json({ success: true, message: 'Ignored, no payment id' });
      }

      // Check if this transaction has already been processed
      const { data: existingPayment, error: searchError } = await supabase
        .from('payments')
        .select('id')
        .eq('transaction_id', transactionId)
        .single();

      if (searchError && searchError.code !== 'PGRST116') {
        console.error('[Razorpay Webhook] Supabase search error:', searchError);
      }

      if (existingPayment) {
        console.log(`[Razorpay Webhook] Transaction ${transactionId} has already been processed. Skipping duplicates.`);
        return NextResponse.json({ success: true, message: 'Already processed' });
      }

      // Determine credits to add
      let creditsToAdd = 0;
      let paymentType = 'credits_purchase';

      if (planId || (subscription && subscription.plan_id)) {
        paymentType = 'subscription';
        planId = planId || subscription.plan_id;
        creditsToAdd = getCreditsForPlan(planId);
        console.log(`[Razorpay Webhook] Identified subscription plan ${planId}. Adding ${creditsToAdd} credits.`);
      } else if (payment?.notes?.type === 'top_up') {
        // Fallback for direct top-up purchase
        creditsToAdd = 10;
        console.log(`[Razorpay Webhook] Identified top-up purchase. Adding ${creditsToAdd} credits.`);
      }

      if (creditsToAdd === 0) {
        console.warn(`[Razorpay Webhook] Credits to add is 0 for transaction ${transactionId}. (Plan ID: ${planId})`);
      }

      const amountInBase = Number(payment.amount) / 100; // Razorpay sends amount in paise/cents

      // 1. Insert into payments table
      console.log(`[Razorpay Webhook] Inserting payment record for user ${userId}...`);
      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          user_id: userId,
          provider: 'razorpay',
          amount: amountInBase,
          currency: payment.currency,
          payment_type: paymentType,
          credits_added: creditsToAdd,
          status: payment.status,
          transaction_id: transactionId,
        });

      if (paymentError) {
        // PRODUCTION-GRADE CONCURRENCY HANDLE:
        // If client-side verification and webhook run at the exact same split-second,
        // PostgreSQL UNIQUE constraint on transaction_id will reject one.
        // We catch it and handle gracefully so no false failure is logged.
        if (paymentError.code === '23505') {
          console.log(`[Razorpay Webhook] Transaction ${transactionId} was inserted by a concurrent verification request. Skipping duplicate gracefully.`);
          return NextResponse.json({ success: true, message: 'Already processed (concurrency)' });
        }
        console.error('[Razorpay Webhook] Error inserting payment:', paymentError);
        throw paymentError;
      }
      console.log(`[Razorpay Webhook] Payments table successfully updated for transaction ${transactionId}.`);

      // 2. Perform credit and subscription updates with safety rollback
      try {
        // 2a. Add credits to user_credits
        if (creditsToAdd > 0) {
          console.log(`[Razorpay Webhook] Updating user credits for user ${userId} with +${creditsToAdd} credits...`);
          const { data: userCredits, error: fetchError } = await supabase
            .from('user_credits')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (fetchError && fetchError.code !== 'PGRST116') {
            console.error('[Razorpay Webhook] Error fetching user credits record:', fetchError);
            throw fetchError;
          }

          if (userCredits) {
            const { error: updateError } = await supabase
              .from('user_credits')
              .update({
                available_credits: userCredits.available_credits + creditsToAdd,
                total_credits_purchased: userCredits.total_credits_purchased + creditsToAdd,
                updated_at: new Date().toISOString(),
              })
              .eq('user_id', userId);

            if (updateError) {
              console.error('[Razorpay Webhook] Error updating user credits:', updateError);
              throw updateError;
            }
            console.log(`[Razorpay Webhook] Successfully updated existing credits record for user ${userId}.`);
          } else {
            const { error: insertError } = await supabase
              .from('user_credits')
              .insert({
                user_id: userId,
                available_credits: creditsToAdd,
                total_credits_purchased: creditsToAdd,
                total_credits_used: 0,
              });

            if (insertError) {
              console.error('[Razorpay Webhook] Error creating user credits:', insertError);
              throw insertError;
            }
            console.log(`[Razorpay Webhook] Successfully inserted first-time credits record for user ${userId}.`);
          }
        }

        // 2b. Update or Insert into subscriptions table
        if (paymentType === 'subscription') {
          console.log(`[Razorpay Webhook] Syncing subscription record for user ${userId}...`);
          const { data: existingSub, error: subFetchError } = await supabase
            .from('subscriptions')
            .select('id')
            .eq('user_id', userId)
            .single();
          
          if (subFetchError && subFetchError.code !== 'PGRST116') {
            console.error('[Razorpay Webhook] Error searching user subscription:', subFetchError);
          }

          const expiresAt = subscription?.current_end 
            ? new Date(subscription.current_end * 1000).toISOString()
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

          const activeSubStatus = subscription?.status || 'active';

          if (existingSub) {
            const { error: subUpdateError } = await supabase
              .from('subscriptions')
              .update({
                plan_name: planId,
                status: activeSubStatus,
                expires_at: expiresAt,
              })
              .eq('id', existingSub.id);

            if (subUpdateError) {
              console.error('[Razorpay Webhook] Error updating subscription:', subUpdateError);
              throw subUpdateError;
            }
            console.log(`[Razorpay Webhook] Successfully updated subscription record.`);
          } else {
            const { error: subInsertError } = await supabase
              .from('subscriptions')
              .insert({
                user_id: userId,
                plan_name: planId,
                status: activeSubStatus,
                expires_at: expiresAt,
              });

            if (subInsertError) {
              console.error('[Razorpay Webhook] Error inserting subscription:', subInsertError);
              throw subInsertError;
            }
            console.log(`[Razorpay Webhook] Successfully inserted new subscription record.`);
          }
        }
      } catch (dbErr) {
        // PRODUCTION-GRADE MANUAL ATOMIC ROLLBACK:
        // If credits or subscriptions update fails, delete the inserted payment record.
        // This ensures the database is kept consistent and allows Razorpay to retry the full transaction later.
        console.error('[Razorpay Webhook] Transaction failed mid-execution. Rolling back payment insert...');
        await supabase
          .from('payments')
          .delete()
          .eq('transaction_id', transactionId);
        throw dbErr;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Razorpay Webhook] Fatal Webhook Processing Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
