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
  try {
    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
      userId,
      planId,
      tierName,
    } = await req.json();

    if (!razorpay_payment_id || !razorpay_signature || !userId || !planId) {
      console.error('[Razorpay Verify] Missing required verification fields');
      return NextResponse.json(
        { error: 'Missing required verification fields' },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error('[Razorpay Verify] RAZORPAY_KEY_SECRET is not configured');
      return NextResponse.json(
        { error: 'RAZORPAY_KEY_SECRET is not configured' },
        { status: 500 }
      );
    }

    // 1. Verify Razorpay Subscription Signature securely
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(razorpay_payment_id + '|' + razorpay_subscription_id)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      console.error('[Razorpay Verify] Signature mismatch. Payment rejected.');
      return NextResponse.json(
        { error: 'Invalid payment signature. Verification failed.' },
        { status: 400 }
      );
    }

    console.log('[Razorpay Verify] Signature verified successfully. Fetching payment details from Razorpay...');

    // 2. Fetch payment and subscription details from Razorpay to get accurate amount & currency
    const razorpayInstance = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const payment = await razorpayInstance.payments.fetch(razorpay_payment_id);
    const subscription = await razorpayInstance.subscriptions.fetch(razorpay_subscription_id);

    const supabase = createAdminClient();

    // 3. Check if transaction has already been processed (prevent duplicates)
    const { data: existingPayment, error: searchError } = await supabase
      .from('payments')
      .select('id')
      .eq('transaction_id', razorpay_payment_id)
      .single();

    if (searchError && searchError.code !== 'PGRST116') {
      console.error('[Razorpay Verify] Supabase search error:', searchError);
    }

    if (existingPayment) {
      console.log(`[Razorpay Verify] Transaction ${razorpay_payment_id} already processed.`);
      return NextResponse.json({ success: true, message: 'Already processed' });
    }

    const creditsToAdd = getCreditsForPlan(planId);
    const amountInBase = Number(payment.amount) / 100;

    console.log(`[Razorpay Verify] Processing payment of ${payment.currency} ${amountInBase} for user ${userId}. Adding +${creditsToAdd} credits.`);

    // 4. Update payments table
    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        user_id: userId,
        provider: 'razorpay',
        amount: amountInBase,
        currency: payment.currency,
        payment_type: 'subscription',
        credits_added: creditsToAdd,
        status: payment.status,
        transaction_id: razorpay_payment_id,
      });

    if (paymentError) {
      if (paymentError.code === '23505') {
        console.log(`[Razorpay Verify] Transaction ${razorpay_payment_id} was processed by a concurrent webhook request. Skipping duplicate gracefully.`);
        return NextResponse.json({ success: true, message: 'Already processed (concurrency)' });
      }
      console.error('[Razorpay Verify] Error inserting payment:', paymentError);
      throw paymentError;
    }
    console.log(`[Razorpay Verify] Payments table successfully updated for transaction ${razorpay_payment_id}.`);

    // 5. Perform credit and subscription updates with safety rollback
    try {
      // 5a. Update user_credits table
      if (creditsToAdd > 0) {
        const { data: userCredits, error: fetchError } = await supabase
          .from('user_credits')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (fetchError && fetchError.code !== 'PGRST116') {
          console.error('[Razorpay Verify] Error fetching user credits:', fetchError);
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
            console.error('[Razorpay Verify] Error updating user credits:', updateError);
            throw updateError;
          }
          console.log(`[Razorpay Verify] Successfully added +${creditsToAdd} credits for user ${userId}.`);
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
            console.error('[Razorpay Verify] Error inserting user credits:', insertError);
            throw insertError;
          }
          console.log(`[Razorpay Verify] Successfully created credit record with +${creditsToAdd} credits for user ${userId}.`);
        }
      }

      // 5b. Update subscriptions table
      const { data: existingSub, error: subFetchError } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (subFetchError && subFetchError.code !== 'PGRST116') {
        console.error('[Razorpay Verify] Error searching user subscription:', subFetchError);
      }

      const expiresAt = subscription.current_end
        ? new Date(subscription.current_end * 1000).toISOString()
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      if (existingSub) {
        const { error: subUpdateError } = await supabase
          .from('subscriptions')
          .update({
            plan_name: planId,
            status: subscription.status || 'active',
            expires_at: expiresAt,
          })
          .eq('id', existingSub.id);

        if (subUpdateError) {
          console.error('[Razorpay Verify] Error updating subscription:', subUpdateError);
          throw subUpdateError;
        }
        console.log(`[Razorpay Verify] Successfully updated subscription record for user ${userId}.`);
      } else {
        const { error: subInsertError } = await supabase
          .from('subscriptions')
          .insert({
            user_id: userId,
            plan_name: planId,
            status: subscription.status || 'active',
            expires_at: expiresAt,
          });

        if (subInsertError) {
          console.error('[Razorpay Verify] Error inserting subscription:', subInsertError);
          throw subInsertError;
        }
        console.log(`[Razorpay Verify] Successfully created subscription record for user ${userId}.`);
      }
    } catch (dbErr) {
      console.error('[Razorpay Verify] Transaction failed mid-execution. Rolling back payment insert...');
      await supabase
        .from('payments')
        .delete()
        .eq('transaction_id', razorpay_payment_id);
      throw dbErr;
    }

    console.log(`[Razorpay Verify] Verification process fully complete for user ${userId}`);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Razorpay Verify] Fatal verification error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
