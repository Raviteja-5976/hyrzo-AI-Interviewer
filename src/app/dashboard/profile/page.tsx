"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { User, CreditCard, Clock, Activity, Zap } from "lucide-react";
import styles from "./profile.module.css";
import Link from "next/link";

interface UserProfileData {
  name: string;
  email: string;
  createdAt: string;
}

interface UserCreditsData {
  available_credits: number;
  total_credits_purchased: number;
  total_credits_used: number;
}

interface SubscriptionData {
  plan_name: string;
  status: string;
  expires_at: string;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [credits, setCredits] = useState<UserCreditsData | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setProfile({
          name: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
          email: user.email || "",
          createdAt: new Date(user.created_at).toLocaleDateString(),
        });

        // Load credits
        const { data: creditsData } = await supabase
          .from("user_credits")
          .select("*")
          .eq("user_id", user.id)
          .single();
        
        if (creditsData) {
          setCredits(creditsData);
        }

        // Load subscription
        const { data: subData } = await supabase
          .from("subscriptions")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (subData) {
          setSubscription(subData);
        }

      } catch (error) {
        console.error("Error loading profile data:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [supabase]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={styles.container}>
        <h2>Please log in to view your profile</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>My Profile</h1>
        <p className={styles.subtitle}>Manage your account details and credits</p>
      </header>

      <div className={styles.grid}>
        {/* User Info Card */}
        <div className={`${styles.card} ${styles.profileCard}`}>
          <div className={styles.avatarLarge}>
            {profile.name.substring(0, 2).toUpperCase()}
          </div>
          <h2 className={styles.userName}>{profile.name}</h2>
          <p className={styles.userEmail}>{profile.email}</p>
          <div className={styles.memberSince}>
            <Clock size={16} /> Member since {profile.createdAt}
          </div>
        </div>

        {/* Credits Card */}
        <div className={`${styles.card} ${styles.creditsCard}`}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>
              <Zap size={20} className={styles.iconPurple} /> Available Credits
            </h3>
          </div>
          <div className={styles.creditsDisplay}>
            <span className={styles.creditsNumber}>
              {credits?.available_credits || 0}
            </span>
            <span className={styles.creditsLabel}>Credits</span>
          </div>
          <div className={styles.creditsStats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Total Purchased</span>
              <span className={styles.statValue}>{credits?.total_credits_purchased || 0}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Total Used</span>
              <span className={styles.statValue}>{credits?.total_credits_used || 0}</span>
            </div>
          </div>
          <div className={styles.cardActions}>
            <Link href="/pricing" className={styles.primaryButton}>
              Buy More Credits
            </Link>
          </div>
        </div>

        {/* Subscription Card */}
        <div className={`${styles.card} ${styles.subscriptionCard}`}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>
              <CreditCard size={20} className={styles.iconPurple} /> Current Plan
            </h3>
          </div>
          
          {subscription ? (
            <div className={styles.subscriptionDetails}>
              <div className={styles.planNameWrapper}>
                <span className={styles.planName}>
                  {/* Try to format the plan name nicely */}
                  {subscription.plan_name.replace('plan_', 'Plan ').toUpperCase()}
                </span>
                <span className={`${styles.statusBadge} ${subscription.status === 'active' ? styles.statusActive : ''}`}>
                  {subscription.status}
                </span>
              </div>
              <div className={styles.expiryInfo}>
                <p>Expires on: <strong>{new Date(subscription.expires_at).toLocaleDateString()}</strong></p>
              </div>
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p>You are currently on the Free Plan.</p>
            </div>
          )}
          
          <div className={styles.cardActions}>
             <Link href="/pricing" className={styles.secondaryButton}>
               View All Plans
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
