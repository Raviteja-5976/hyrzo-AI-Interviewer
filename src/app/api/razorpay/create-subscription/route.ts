import Razorpay from 'razorpay';
import { NextResponse } from 'next/server';

const instance = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
  try {
    const { planId, userId } = await req.json();

    if (!planId) {
      return NextResponse.json({ error: 'Plan ID is required' }, { status: 400 });
    }
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // total_count defines how many billing cycles this subscription will run.
    // Setting it to 120 means it runs for 120 billing cycles (e.g., 10 years if monthly) before expiring,
    // allowing the user to cancel manually anytime before that.
    const subscription = await instance.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 120,
      notes: {
        userId: userId,
      },
    });

    return NextResponse.json({ subscriptionId: subscription.id });
  } catch (error: any) {
    console.error('Error creating subscription:', JSON.stringify(error, null, 2));
    
    // Razorpay often sends errors inside `error.error.description`
    const errorMsg = error.error?.description || error.message || 'Internal server error';
    
    return NextResponse.json({ error: errorMsg, details: error }, { status: 500 });
  }
}
