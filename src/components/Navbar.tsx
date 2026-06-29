"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';

export function Navbar() {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    fetchUser();
    
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null);
    });
    
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down & past 100px
        setIsVisible(false);
      } else {
        // Scrolling up or at the very top
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <nav className={`pill-nav ${isVisible ? 'nav-visible' : 'nav-hidden'}`}>
      <div className="flex items-center gap-2">
        <Image src="/hyrzo-logo.png" alt="Hyrzo Logo" width={32} height={32} style={{ objectFit: 'contain' }} />
        <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>HYRZO interview</span>
      </div>
      
      <div className="nav-links">
        <Link href="#features">Features</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="#demo">Demo</Link>
        <Link href="#faq">FAQ</Link>
      </div>
      
      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button 
                style={{ 
                  fontSize: '0.9rem', 
                  fontWeight: 600, 
                  color: 'var(--color-purple)', 
                  background: 'rgba(107, 46, 202, 0.05)', 
                  padding: '0.5rem 1.25rem', 
                  borderRadius: '8px', 
                  cursor: 'pointer', 
                  border: '1px solid rgba(107, 46, 202, 0.2)', 
                  transition: 'all 0.2s' 
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(107, 46, 202, 0.1)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(107, 46, 202, 0.05)'}
              >
                Dashboard
              </button>
            </Link>
            <div className="flex items-center gap-2" style={{ padding: '0.25rem 0.75rem', background: 'rgba(0,0,0,0.03)', borderRadius: '20px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--color-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', fontSize: '0.8rem' }}>
                {user.user_metadata?.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.user_metadata?.full_name || 'Profile'}</span>
            </div>
            <button 
              onClick={handleLogout} 
              style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e11d48', background: 'rgba(225, 29, 72, 0.1)', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', border: 'none', transition: 'all 0.2s' }}
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(225, 29, 72, 0.15)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'rgba(225, 29, 72, 0.1)'}
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link href="/login" className="nav-links" style={{ color: '#111', display: 'block' }}>Login</Link>
            <Link href="/login"><button className="btn btn-glow">Get Started</button></Link>
          </>
        )}
      </div>
    </nav>
  );
}
