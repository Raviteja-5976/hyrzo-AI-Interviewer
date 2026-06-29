"use client";

import React, { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Briefcase, Video, FileText, Target, Loader2 } from "lucide-react";
import styles from "./dashboard.module.css";
import { DashboardContext } from "./layout";
import { createClient } from "@/utils/supabase/client";

type DashboardItem = {
  id: string;
  type: 'job_role' | 'interview' | 'written_test' | 'ats_score';
  title: string;
  subtitle: string;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const { openModal } = useContext(DashboardContext);
  const supabase = createClient();
  
  const [items, setItems] = useState<DashboardItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [jobsRes, interviewsRes, testsRes, atsRes] = await Promise.all([
        supabase.from('job_roles').select('*').eq('user_id', user.id),
        supabase.from('interviews').select('*').eq('user_id', user.id).is('job_id', null),
        supabase.from('written_tests').select('*').eq('user_id', user.id).is('job_id', null),
        supabase.from('resumes_ats').select('*').eq('user_id', user.id).is('job_id', null)
      ]);

      const allItems: DashboardItem[] = [];

      if (jobsRes.data) {
        jobsRes.data.forEach((job: any) => {
          allItems.push({
            id: job.id,
            type: 'job_role',
            title: job.title || 'Untitled Job Role',
            subtitle: job.company_name || 'No company specified',
            created_at: job.created_at
          });
        });
      }

      if (interviewsRes.data) {
        interviewsRes.data.forEach((interview: any) => {
          allItems.push({
            id: interview.id,
            type: 'interview',
            title: interview.interview_type + ' Interview',
            subtitle: `Status: ${interview.status}`,
            created_at: interview.created_at
          });
        });
      }

      if (testsRes.data) {
        testsRes.data.forEach((test: any) => {
          allItems.push({
            id: test.id,
            type: 'written_test',
            title: test.category + ' Written Test',
            subtitle: `Score: ${test.score || 0}`,
            created_at: test.created_at
          });
        });
      }

      if (atsRes.data) {
        atsRes.data.forEach((ats: any) => {
          allItems.push({
            id: ats.id,
            type: 'ats_score',
            title: 'ATS Resume Scan',
            subtitle: `Score: ${ats.ats_score || 0}`,
            created_at: ats.created_at
          });
        });
      }

      allItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      setItems(allItems);
      setLoading(false);
    }

    fetchDashboardData();
  }, [supabase]);

  const renderIcon = (type: string) => {
    switch (type) {
      case 'job_role': return <Briefcase size={24} />;
      case 'interview': return <Video size={24} />;
      case 'written_test': return <FileText size={24} />;
      case 'ats_score': return <Target size={24} />;
      default: return <Plus size={24} />;
    }
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'job_role': return styles.cardJobRole;
      case 'interview': return styles.cardInterview;
      case 'written_test': return styles.cardWrittenTest;
      case 'ats_score': return styles.cardAts;
      default: return '';
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case 'job_role': return 'Job Role';
      case 'interview': return 'Interview';
      case 'written_test': return 'Written Test';
      case 'ats_score': return 'ATS Score';
      default: return 'Item';
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
      </div>

      <div className={styles.grid}>
        <div 
          className={styles.addNewTile}
          onClick={openModal}
        >
          <div className={styles.addNewIcon}>
            <Plus size={24} className="gradient-text-purple" />
          </div>
          <span className={styles.addNewText}>Add New +</span>
        </div>

        {loading ? (
          <>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={styles.card} style={{ pointerEvents: 'none' }}>
                <div className="skeleton" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', width: '60px', height: '20px', borderRadius: '6px' }} />
                <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '12px' }} />
                <div style={{ marginTop: '0.5rem' }}>
                  <div className="skeleton" style={{ width: '70%', height: '20px', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ width: '40%', height: '14px' }} />
                </div>
              </div>
            ))}
          </>
        ) : (
          items.map((item) => (
          <div 
            key={item.id} 
            className={`${styles.card} ${getTypeStyle(item.type)}`}
            onClick={() => {
              if (item.type === 'job_role') {
                router.push(`/dashboard/job-role/${item.id}`);
              } else {
                router.push(`/dashboard/${item.type.replace('_', '-')}/${item.id}`);
              }
            }}
          >
            <span className={styles.cardType}>{getTypeName(item.type)}</span>
            <div className={styles.cardIcon}>
              {renderIcon(item.type)}
            </div>
            <div>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardSubtitle}>{item.subtitle}</p>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}
