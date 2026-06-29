"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { InteractiveBackground } from '@/components/InteractiveBackground';

export default function LoginPage() {
  const [view, setView] = useState<'login' | 'signup' | 'otp'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if keys are missing
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('xyz.supabase.co')) {
      setError("Authentication is disabled: Please add your Supabase URL and Anon Key to the .env.local file and restart the server.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError(null);
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setView('otp');
    setLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if keys are missing
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('xyz.supabase.co')) {
      setError("Authentication is disabled: Please add your Supabase URL and Anon Key to the .env.local file and restart the server.");
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Trigger OTP after password validation
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
    });
    
    if (otpError) {
      setError(otpError.message);
      setLoading(false);
      return;
    }

    setView('otp');
    setLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Verify OTP using the standard token type 'email'
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: 'email'
    });

    if (error) {
      // If 'email' type fails, try 'signup' type (depends on whether it was a signup flow)
      const { error: signupError } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'signup'
      });
      
      if (signupError) {
        setError(signupError.message);
        setLoading(false);
        return;
      }
    }

    router.push('/');
    setLoading(false);
  };

  return (
    <>
      <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 10 }}>
        {/* Left Side - App Info */}
        <div style={{ 
          flex: 1, 
          padding: '4rem', 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center',
          borderRight: '1px solid var(--glass-border)',
          background: 'rgba(255, 255, 255, 0.4)',
          backdropFilter: 'blur(10px)'
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '4rem' }}>
            <Image src="/hyrzo-logo.png" alt="Hyrzo Logo" width={40} height={40} />
            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>HYRZO interview</span>
          </Link>
          
          <h1 style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.1 }}>
            Master Every <br />
            <span className="gradient-text-purple">Interview</span>
          </h1>
          
          <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '3rem', maxWidth: '500px', lineHeight: 1.6 }}>
            Practice real interviews with AI feedback on speaking pace, confidence, and technical accuracy. Secure your dream role today.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              "Real-time feedback and analysis",
              "ATS Resume scoring",
              "Customized role-specific interviews"
            ].map((feature, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--color-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span style={{ fontWeight: 500, fontSize: '1.05rem' }}>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '2rem'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '360px', padding: '2rem', position: 'relative' }}>
            
            {view === 'otp' ? (
              <>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Check your email</h2>
                <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.85rem' }}>We've sent an 8-digit verification code to <b style={{ color: '#111' }}>{email}</b></p>
                
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>Verification Code</label>
                    <input 
                      type="text" 
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 8-digit code"
                      required
                      style={{ 
                        width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #ddd', 
                        fontSize: '1.1rem', textAlign: 'center', letterSpacing: '0.25rem', outline: 'none'
                      }}
                    />
                  </div>
                  
                  {error && <div style={{ color: '#e11d48', fontSize: '0.85rem', background: 'rgba(225, 29, 72, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>{error}</div>}
                  
                  <button type="submit" disabled={loading} className="btn btn-glow" style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem', marginTop: '0.5rem' }}>
                    {loading ? "Verifying..." : "Verify & Continue"}
                  </button>
                </form>
              </>
            ) : (
              <>
                {/* Toggle Bar */}
                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.05)', borderRadius: '10px', padding: '0.25rem', marginBottom: '1.5rem' }}>
                  <button 
                    onClick={() => { setView('login'); setError(null); }}
                    style={{ 
                      flex: 1, padding: '0.5rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, border: 'none', cursor: 'pointer',
                      background: view === 'login' ? '#fff' : 'transparent', 
                      color: view === 'login' ? '#111' : '#666',
                      boxShadow: view === 'login' ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => { setView('signup'); setError(null); }}
                    style={{ 
                      flex: 1, padding: '0.5rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, border: 'none', cursor: 'pointer',
                      background: view === 'signup' ? '#fff' : 'transparent', 
                      color: view === 'signup' ? '#111' : '#666',
                      boxShadow: view === 'signup' ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Signup
                  </button>
                </div>

                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                  {view === 'login' ? "Welcome back" : "Create an account"}
                </h2>
                <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                  {view === 'login' ? "Enter your details to access your dashboard." : "Start practicing and mastering interviews today."}
                </p>

                <form onSubmit={view === 'login' ? handleLogin : handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {view === 'signup' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>Full Name</label>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        required
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  )}
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>Email Address</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>Password</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type={showPassword ? "text" : "password"} 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        style={{ width: '100%', padding: '0.75rem', paddingRight: '2.5rem', borderRadius: '10px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' }}
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex' }}
                      >
                        {showPassword ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {view === 'signup' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>Confirm Password</label>
                      <div style={{ position: 'relative' }}>
                        <input 
                          type={showConfirmPassword ? "text" : "password"} 
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                          style={{ width: '100%', padding: '0.75rem', paddingRight: '2.5rem', borderRadius: '10px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' }}
                        />
                        <button 
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex' }}
                        >
                          {showConfirmPassword ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {error && <div style={{ color: '#e11d48', fontSize: '0.85rem', background: 'rgba(225, 29, 72, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>{error}</div>}

                  <button type="submit" disabled={loading} className="btn btn-glow" style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem', marginTop: '0.25rem' }}>
                    {loading ? "Processing..." : view === 'login' ? "Log In" : "Create Account"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
