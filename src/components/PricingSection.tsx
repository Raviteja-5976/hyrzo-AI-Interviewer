"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

// Define the Razorpay window object
declare global {
  interface Window {
    Razorpay: any;
  }
}

export function PricingSection() {
  const [isIndia, setIsIndia] = useState<boolean>(false);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const checkLocation = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch('https://ipapi.co/json/', { signal: controller.signal });
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          if (mounted && (data.country_code === 'IN' || data.country === 'India')) {
            setIsIndia(true);
          }
        }
      } catch (error) {
        // Fallback to USD is already the default
      }
    };
    checkLocation();
    
    // Dynamically load Razorpay script
    const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };
    
    loadRazorpayScript();

    return () => { mounted = false; };
  }, []);

  const tiers = [
    {
      name: "Tier 1",
      inrPrice: "₹149",
      usdPrice: "$4.99",
      credits: 60,
      inrPer10: "₹24.83",
      usdPer10: "$0.83",
      description: "Perfect for getting started.",
      popular: false,
      planId: process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER1 || ""
    },
    {
      name: "Tier 2",
      inrPrice: "₹399",
      usdPrice: "$14.99",
      credits: 180,
      inrPer10: "₹22.16",
      usdPer10: "$0.83",
      description: "For regular interview practice.",
      popular: false,
      planId: process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER2 || ""
    },
    {
      name: "Tier 3",
      inrPrice: "₹799",
      usdPrice: "$29.99",
      credits: 400,
      inrPer10: "₹19.97",
      usdPer10: "$0.75",
      description: "Serious job seekers.",
      popular: true,
      planId: process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER3 || ""
    },
    {
      name: "Tier 4",
      inrPrice: "₹1499",
      usdPrice: "$55.99",
      credits: 800,
      inrPer10: "₹18.73",
      usdPer10: "$0.70",
      description: "Heavy volume usage.",
      popular: false,
      planId: process.env.NEXT_PUBLIC_RAZORPAY_PLAN_TIER4 || ""
    }
  ];

  const topUp = {
    name: "Extra Top-Up",
    inrPrice: "₹35",
    usdPrice: "$0.99",
    credits: 10,
    inrPer10: "₹35.00",
    usdPer10: "$0.99"
  };

  const handleSubscribe = async (tierName: string, planId: string) => {
    // We only trigger Razorpay for Indian users based on the requirements
    if (!isIndia) {
      alert("Razorpay is currently set up for India payments only in this demo.");
      return;
    }

    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    if (!userId) {
      alert("Please log in to subscribe.");
      // Optional: redirect to login
      // window.location.href = '/login';
      return;
    }

    setLoadingTier(tierName);

    try {
      // 1. Create subscription on the backend
      const response = await fetch('/api/razorpay/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create subscription');
      }

      // 2. Initialize Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Enter the Key ID generated from the Dashboard
        subscription_id: data.subscriptionId, // The subscription ID from our backend
        name: "Hyrzo",
        description: `${tierName} Subscription`,
        // image: "/logo.png", // Optional logo
        handler: async function (response: any) {
          // This function runs when the payment is successful
          console.log("Payment Successful!", response);
          
          try {
            // Trigger server-side secure payment verification
            const verifyResponse = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
                userId: userId,
                planId: planId,
                tierName: tierName
              }),
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(verifyData.error || 'Failed to verify payment with server');
            }

            alert(`Successfully subscribed to ${tierName}! Your credits have been updated.`);
            // Reload page so they see their new credits immediately
            window.location.reload();
          } catch (verifyError: any) {
            console.error("Payment Verification Failed:", verifyError);
            alert(`Payment succeeded, but credit activation failed: ${verifyError.message}. Please contact support.`);
          }
        },
        theme: {
          color: "#9C27B0", // Purple color to match Hyrzo theme
        },
      };

      if (!window.Razorpay) {
        alert("Razorpay SDK failed to load. Please check your connection.");
        return;
      }

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        console.error("Payment Failed", response.error);
        alert("Payment failed: " + response.error.description);
      });

      rzp.open();
    } catch (error: any) {
      console.error(error);
      alert("Error initiating payment: " + error.message);
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <section id="pricing" className="section" style={{ paddingTop: '4rem' }}>
      <h2 className="section-title">Simple, Transparent <span className="gradient-text-purple">Pricing</span></h2>
      <p className="section-subtitle">Choose the plan that fits your career goals. Credits are used for interviews and ATS checks.</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <div className="pricing-grid" style={{ maxWidth: '100%', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {tiers.map((tier, idx) => (
              <div key={idx} className={`glass-panel pricing-card ${tier.popular ? 'ai-glow' : ''}`} style={tier.popular ? { border: '1px solid var(--color-purple)', position: 'relative' } : {}}>
                {tier.popular && (
                  <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'var(--color-purple)', color: '#fff', padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                    MOST POPULAR
                  </div>
                )}
                <h3 style={{ fontSize: '1.5rem', fontWeight: 600 }}>{tier.name}</h3>
                <div className="price" style={{ margin: '1rem 0' }}>
                  {isIndia ? tier.inrPrice : tier.usdPrice}<span style={{ fontSize: '1rem', color: '#666' }}>/mo</span>
                </div>
                <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{tier.description}</p>
                
                <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                  <div style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--color-purple)', marginBottom: '0.5rem' }}>{tier.credits} Credits</div>
                  <div style={{ fontSize: '0.85rem', color: '#666' }}>Cost per 10 credits: {isIndia ? tier.inrPer10 : tier.usdPer10}</div>
                </div>
                
                <button 
                  onClick={() => handleSubscribe(tier.name, tier.planId)}
                  disabled={loadingTier === tier.name}
                  className={`btn w-full ${tier.popular ? 'btn-glow' : 'btn-secondary'}`} 
                  style={{ padding: '1rem' }}
                >
                  {loadingTier === tier.name ? 'Processing...' : `Choose ${tier.name}`}
                </button>
              </div>
            ))}
          </div>

          {/* Top-up block */}
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>Need more credits?</h3>
              <p style={{ color: '#666', fontSize: '0.9rem' }}>Grab an extra 10 credits anytime. They never expire.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{isIndia ? topUp.inrPrice : topUp.usdPrice}</div>
                <div style={{ fontSize: '0.8rem', color: '#666' }}>per 10 credits</div>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }}>Buy Top-Up</button>
            </div>
          </div>
        </div>
    </section>
  );
}

