"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Award,
  Plus,
  Zap,
  X,
  Briefcase,
  Settings,
  FileText,
  Video
} from "lucide-react";
import styles from "./dashboard.module.css";
import { createClient } from "@/utils/supabase/client";

export const DashboardContext = React.createContext<{
  openModal: () => void;
}>({ openModal: () => {} });

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [userName, setUserName] = React.useState("Loading...");
  const [userInitials, setUserInitials] = React.useState("");
  const supabase = createClient();

  React.useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const name = user.user_metadata?.full_name || user.email?.split('@')[0] || "User";
        setUserName(name);
        setUserInitials(name.substring(0, 2).toUpperCase());
      } else {
        setUserName("Guest");
        setUserInitials("GU");
      }
    }
    getUser();
  }, [supabase.auth]);

  const navLinks = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    {
      name: "My Score",
      href: "/dashboard/my-score",
      icon: <Award size={20} />,
    },
  ];

  return (
    <div className={styles.dashboardContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className="flex items-center gap-2">
            <Image src="/hyrzo-logo.png" alt="Hyrzo Logo" width={24} height={24} style={{ objectFit: 'contain' }} />
            <div>
              <span className="gradient-text-purple" style={{ fontSize: '1.25rem', fontWeight: 800 }}>HYRZO</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, marginLeft: '0.3rem', color: '#111' }}>interview</span>
            </div>
          </div>
        </div>

        <button className={styles.newButton} onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          <span>New +</span>
        </button>

        <nav className={styles.navLinks}>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`${styles.navItem} ${isActive ? styles.active : ""}`}
              >
                {link.icon}
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>



        <button className={styles.upgradeBtn}>
          <Zap size={20} />
          <span>Upgrade Plan</span>
        </button>

        <Link href="/dashboard/profile" className={styles.userProfile}>
          <div className={styles.avatar}>{userInitials}</div>
          <div>
            <div className={styles.userName}>{userName}</div>
            <div className={styles.userRole}>Free Plan</div>
          </div>
        </Link>
      </aside>

      <main className={styles.mainContent}>
        <DashboardContext.Provider value={{ openModal: () => setIsModalOpen(true) }}>
          {children}
        </DashboardContext.Provider>
      </main>

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button 
              className={styles.modalClose}
              onClick={() => setIsModalOpen(false)}
            >
              <X size={24} />
            </button>
            
            <h2 className={styles.modalTitle}>Create New</h2>
            <p className={styles.modalSubtitle}>What would you like to add today?</p>
            
            <div className={styles.optionsGrid}>
              <Link href="/dashboard/add-job-role" className={styles.optionCard} onClick={() => setIsModalOpen(false)} style={{ textDecoration: 'none' }}>
                <div className={`${styles.optionIconWrapper} ${styles.jobRoleIcon}`}>
                  <Briefcase size={32} />
                </div>
                <span className={styles.optionTitle}>Add Job Role</span>
              </Link>
              
              <div className={styles.optionCard}>
                <div className={`${styles.optionIconWrapper} ${styles.writtenTestIcon}`}>
                  <FileText size={32} />
                </div>
                <span className={styles.optionTitle}>Written Test</span>
              </div>
              
              <div className={styles.optionCard}>
                <div className={`${styles.optionIconWrapper} ${styles.quickInterviewIcon}`}>
                  <Video size={32} />
                </div>
                <span className={styles.optionTitle}>Quick Interview</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
