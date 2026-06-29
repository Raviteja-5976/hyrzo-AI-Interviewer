"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { 
  Briefcase, Video, FileText, Target, Plus, 
  MapPin, DollarSign, Globe, Loader2, X,
  Settings, Trash2, Upload, Paperclip,
  Sparkles, Clock, Award, Play, ChevronRight, CheckCircle2
} from "lucide-react";
import styles from "./job-role.module.css";
import dashboardStyles from "../../dashboard.module.css";

export default function JobRolePage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const id = params.id as string;

  const [jobRole, setJobRole] = useState<any>(null);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [writtenTests, setWrittenTests] = useState<any[]>([]);
  const [atsScores, setAtsScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isInterviewModalOpen, setInterviewModalOpen] = useState(false);
  const [isTestModalOpen, setTestModalOpen] = useState(false);
  const [isAtsModalOpen, setAtsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit / Settings Popup States
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  const [isSavingJob, setIsSavingJob] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [deletingResumeId, setDeletingResumeId] = useState<string | null>(null);

  const [editedTitle, setEditedTitle] = useState("");
  const [editedCompany, setEditedCompany] = useState("");
  const [editedLocation, setEditedLocation] = useState("");
  const [editedSalary, setEditedSalary] = useState("");
  const [editedWebsite, setEditedWebsite] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedSkills, setEditedSkills] = useState("");

  const [selectedInterview, setSelectedInterview] = useState<any>(null);
  const [isSelectorModalOpen, setSelectorModalOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<"CHALLENGE" | "PREP">("CHALLENGE");
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [isLaunching, setIsLaunching] = useState(false);

  const fetchJobData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [jobRes, intRes, testRes, atsRes] = await Promise.all([
      supabase.from('job_roles').select('*').eq('id', id).single(),
      supabase.from('interviews').select('*').eq('job_id', id).order('created_at', { ascending: false }),
      supabase.from('written_tests').select('*').eq('job_id', id),
      supabase.from('resumes_ats').select('*').eq('job_id', id)
    ]);

    if (jobRes.data) {
      setJobRole(jobRes.data);
      setEditedTitle(jobRes.data.title || "");
      setEditedCompany(jobRes.data.company_name || "");
      setEditedLocation(jobRes.data.location || "");
      setEditedSalary(jobRes.data.expected_salary || "");
      setEditedWebsite(jobRes.data.company_website || "");
      setEditedDescription(jobRes.data.description || "");
      setEditedSkills(jobRes.data.skills_necessary?.join(", ") || "");
    }
    if (intRes.data) setInterviews(intRes.data);
    if (testRes.data) setWrittenTests(testRes.data);
    if (atsRes.data) setAtsScores(atsRes.data);
    
    setLoading(false);
  };

  useEffect(() => {
    if (id) {
      fetchJobData();
    }
  }, [id, supabase]);

  const handleCreateInterview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('interviews').insert({
      job_id: id,
      user_id: user?.id,
      interview_type: formData.get('category'),
      difficulty_tier: formData.get('difficulty'),
      status: 'scheduled'
    });

    setIsSubmitting(false);
    setInterviewModalOpen(false);
    fetchJobData();
  };

  const handleLaunchSession = async () => {
    if (!selectedInterview) return;
    setIsLaunching(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsLaunching(false);
      return;
    }

    try {
      if (selectedInterview.status === "completed") {
        // Retake or Practice completed session - Create a brand new historical entry with parent_id
        const { data: newInterview, error: insertError } = await supabase
          .from("interviews")
          .insert({
            job_id: id,
            user_id: user.id,
            interview_type: selectedInterview.interview_type,
            difficulty_tier: selectedInterview.difficulty_tier,
            status: "scheduled",
            mode: selectedMode,
            parent_id: selectedInterview.id,
            interview_config: { resume_id: selectedResumeId }
          })
          .select()
          .single();

        if (insertError || !newInterview) {
          console.error("Failed to create retake record:", insertError);
          alert("Error starting session retake. Please try again.");
          return;
        }

        // Duplicate workspaces under the new interview
        const { data: parentWorkspaces } = await supabase
          .from("interview_workspaces")
          .select("*")
          .eq("interview_id", selectedInterview.id);

        if (parentWorkspaces && parentWorkspaces.length > 0) {
          const insertPayloads = parentWorkspaces.map(ws => ({
            interview_id: newInterview.id,
            workspace_type: ws.workspace_type,
            title: ws.title,
            prompt: ws.prompt,
            programming_language: ws.programming_language,
            boilerplate: ws.boilerplate,
            test_cases: ws.test_cases,
            submitted_content: "", // clean content for new attempt
            execution_metadata: "",
            score: 0.00,
            ai_feedback: {}
          }));
          await supabase.from("interview_workspaces").insert(insertPayloads);
        }

        router.push(`/dashboard/interview/${newInterview.id}`);
      } else {
        // Scheduled/New session - Update in place
        await supabase
          .from("interviews")
          .update({
            mode: selectedMode,
            interview_config: { resume_id: selectedResumeId }
          })
          .eq("id", selectedInterview.id);

        router.push(`/dashboard/interview/${selectedInterview.id}`);
      }
    } catch (err) {
      console.error("Launch session exception:", err);
    } finally {
      setIsLaunching(false);
      setSelectorModalOpen(false);
    }
  };

  const handleCreateWrittenTest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('written_tests').insert({
      job_id: id,
      user_id: user?.id,
      category: formData.get('category'),
      question: "Sample AI Generated Question for " + formData.get('category')
    });

    setIsSubmitting(false);
    setTestModalOpen(false);
    fetchJobData();
  };

  const handleCreateAts = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('resumes_ats').insert({
      job_id: id,
      user_id: user?.id,
      file_path: "mock/path/resume.pdf",
      ats_score: Math.floor(Math.random() * 40) + 60 // Mock score between 60-100
    });

    setIsSubmitting(false);
    setAtsModalOpen(false);
    fetchJobData();
  };

  const handleUpdateJobRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingJob(true);
    const skillsArray = editedSkills
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const { error } = await supabase
      .from("job_roles")
      .update({
        title: editedTitle,
        company_name: editedCompany,
        location: editedLocation,
        expected_salary: editedSalary,
        company_website: editedWebsite,
        description: editedDescription,
        skills_necessary: skillsArray
      })
      .eq("id", id);

    setIsSavingJob(false);
    if (error) {
      console.error("Error updating job role:", error);
      alert("Error updating job role details.");
    } else {
      await fetchJobData();
      setSettingsModalOpen(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingResume(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("User not authenticated.");
        return;
      }

      const bucket = process.env.NEXT_PUBLIC_SUPABASE_RESUMES_BUCKET || 'resumes';
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `${user.id}/${id}/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      const mockAtsScore = Math.floor(Math.random() * 40) + 60;
      const { error: dbError } = await supabase.from('resumes_ats').insert({
        job_id: id,
        user_id: user.id,
        file_path: filePath,
        ats_score: mockAtsScore
      });

      if (dbError) {
        throw dbError;
      }

      await fetchJobData();
    } catch (err: any) {
      console.error("Resume upload failed:", err);
      alert("Failed to upload resume: " + (err.message || err));
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleDeleteResume = async (resumeId: string, filePath: string) => {
    if (!confirm("Are you sure you want to remove this resume? This will delete it from both your profile and storage.")) return;
    
    setDeletingResumeId(resumeId);
    try {
      const bucket = process.env.NEXT_PUBLIC_SUPABASE_RESUMES_BUCKET || 'resumes';
      const { error: storageError } = await supabase.storage
        .from(bucket)
        .remove([filePath]);

      if (storageError) {
        console.warn("Storage delete notice:", storageError);
      }

      const { error: dbError } = await supabase
        .from('resumes_ats')
        .delete()
        .eq('id', resumeId);

      if (dbError) {
        throw dbError;
      }

      await fetchJobData();
    } catch (err: any) {
      console.error("Resume deletion failed:", err);
      alert("Failed to delete resume: " + (err.message || err));
    } finally {
      setDeletingResumeId(null);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={`${styles.headerCard} glass-panel`}>
           <div className="skeleton" style={{ width: '40%', height: '40px', marginBottom: '1rem' }} />
           <div className="skeleton" style={{ width: '25%', height: '24px', marginBottom: '2rem' }} />
           <div className="flex gap-4">
             <div className="skeleton" style={{ width: '100px', height: '20px' }} />
             <div className="skeleton" style={{ width: '100px', height: '20px' }} />
           </div>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <div className="skeleton" style={{ width: '200px', height: '32px', marginBottom: '1.5rem' }} />
          <div className={styles.grid}>
            {[1, 2, 3].map(i => (
              <div key={i} className={dashboardStyles.card} style={{ pointerEvents: 'none' }}>
                <div className="skeleton" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', width: '60px', height: '20px', borderRadius: '6px' }} />
                <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '12px' }} />
                <div style={{ marginTop: '0.5rem' }}>
                  <div className="skeleton" style={{ width: '70%', height: '20px', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ width: '40%', height: '14px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!jobRole) {
    return <div className={styles.emptyState}>Job Role not found</div>;
  }

  const originalInterviews = interviews.filter(inv => !inv.parent_id);

  const attemptHistory = selectedInterview
    ? interviews
        .filter(inv => inv.id === selectedInterview.id || inv.parent_id === selectedInterview.id)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    : [];

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <div className={styles.headerCard}>
        <div className={styles.headerContent}>
          <button 
            className={styles.settingsIconBtn} 
            onClick={() => setSettingsModalOpen(true)}
            title="Edit Job Role Settings"
          >
            <Settings size={20} />
          </button>
          
          <div className={dashboardStyles.cardType} style={{ background: 'rgba(3, 129, 216, 0.1)', color: 'var(--color-blue)', position: 'absolute', top: 0, right: '3.5rem' }}>
            Job Role
          </div>
          <h1 className={styles.title}>{jobRole.title}</h1>
          {jobRole.company_name && <div className={styles.company}>{jobRole.company_name}</div>}
          
          <div className={styles.detailsGrid}>
            {jobRole.location && (
              <div className={styles.detailItem}>
                <MapPin size={18} /> {jobRole.location}
              </div>
            )}
            {jobRole.expected_salary && (
              <div className={styles.detailItem}>
                <DollarSign size={18} /> {jobRole.expected_salary}
              </div>
            )}
            {jobRole.company_website && (
              <div className={styles.detailItem}>
                <Globe size={18} /> <a href={jobRole.company_website} target="_blank" rel="noreferrer" style={{color: 'inherit'}}>Website</a>
              </div>
            )}
          </div>

          {jobRole.skills_necessary && jobRole.skills_necessary.length > 0 && (
            <div className={styles.skillsContainer}>
              {jobRole.skills_necessary.map((skill: string, idx: number) => (
                <span key={idx} className={styles.skillBadge}>{skill}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interviews Section */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Interviews</h2>
          <button className={`${styles.actionBtn} ${styles.actionBtnInterview}`} onClick={() => setInterviewModalOpen(true)}>
            <Plus size={18} /> Add Interview
          </button>
        </div>
        
        {originalInterviews.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}><Video size={32} /></div>
            <p>No interviews scheduled yet. Attach an interview to this job role.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {originalInterviews.map(inv => (
              <div key={inv.id} className={`${dashboardStyles.card} ${dashboardStyles.cardInterview}`} onClick={() => {
                setSelectedInterview(inv);
                setSelectedMode(inv.mode || "CHALLENGE");
                if (inv.interview_config?.resume_id) {
                  setSelectedResumeId(inv.interview_config.resume_id);
                } else if (atsScores.length > 0) {
                  setSelectedResumeId(atsScores[0].id);
                } else {
                  setSelectedResumeId("");
                }
                setSelectorModalOpen(true);
              }}>
                <span className={dashboardStyles.cardType}>
                  {inv.mode === "PREP" ? "Practice Prep" : "Interview"}
                </span>
                <div className={dashboardStyles.cardIcon}><Video size={24} /></div>
                <div>
                  <h3 className={dashboardStyles.cardTitle}>{inv.interview_type}</h3>
                  <p className={dashboardStyles.cardSubtitle}>
                    Status: <span className="capitalize">{inv.status}</span> | Tier: <span className="capitalize">{inv.difficulty_tier}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Written Tests Section */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Written Tests</h2>
          <button className={`${styles.actionBtn} ${styles.actionBtnWritten}`} onClick={() => setTestModalOpen(true)}>
            <Plus size={18} /> Add Written Test
          </button>
        </div>
        
        {writtenTests.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}><FileText size={32} /></div>
            <p>No written tests created yet.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {writtenTests.map(test => (
              <div key={test.id} className={`${dashboardStyles.card} ${dashboardStyles.cardWrittenTest}`} onClick={() => router.push(`/dashboard/written-test/${test.id}`)}>
                <span className={dashboardStyles.cardType}>Written Test</span>
                <div className={dashboardStyles.cardIcon}><FileText size={24} /></div>
                <div>
                  <h3 className={dashboardStyles.cardTitle}>{test.category}</h3>
                  <p className={dashboardStyles.cardSubtitle}>Score: {test.score || 0}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ATS Scores Section */}
      <div>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>ATS Resume Scans</h2>
          <button className={`${styles.actionBtn} ${styles.actionBtnAts}`} onClick={() => setAtsModalOpen(true)}>
            <Plus size={18} /> Scan Resume
          </button>
        </div>
        
        {atsScores.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}><Target size={32} /></div>
            <p>No resumes scanned against this job role.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {atsScores.map(ats => (
              <div key={ats.id} className={`${dashboardStyles.card} ${dashboardStyles.cardAts}`} onClick={() => router.push(`/dashboard/ats-score/${ats.id}`)}>
                <span className={dashboardStyles.cardType}>ATS Score</span>
                <div className={dashboardStyles.cardIcon}><Target size={24} /></div>
                <div>
                  <h3 className={dashboardStyles.cardTitle}>Resume Match</h3>
                  <p className={dashboardStyles.cardSubtitle}>Score: {ats.ats_score}%</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {isInterviewModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setInterviewModalOpen(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setInterviewModalOpen(false)}><X size={20} /></button>
            <h2 className={styles.modalTitle}>Create Interview</h2>
            <form onSubmit={handleCreateInterview}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Category</label>
                <select name="category" className={styles.select}>
                  <option value="TECHNICAL">Technical</option>
                  <option value="HR">HR</option>
                </select>
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Difficulty</label>
                <select name="difficulty" className={styles.select}>
                  <option value="easy">Easy (Charges 2 credits/min)</option>
                  <option value="medium">Medium (Charges 4 credits/min)</option>
                  <option value="hard">Hard (Charges 6 credits/min)</option>
                </select>
                <p style={{ fontSize: "11px", color: "#6b7280", marginTop: "6px", lineHeight: "1.4" }}>
                  ⚠️ Minimum requirement: <strong>10 credits</strong> balance to start the session.
                </p>
              </div>
              <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className={styles.spin} /> : "Create & Attach"}
              </button>
            </form>
          </div>
        </div>
      )}

      {isSelectorModalOpen && selectedInterview && (
        <div className={styles.modalOverlay} onClick={() => setSelectorModalOpen(false)}>
          <div className={`${styles.modalContent} ${styles.selectorModal}`} onClick={e => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setSelectorModalOpen(false)}><X size={20} /></button>
            
            {/* Premium Header */}
            <div className={styles.modalHeader}>
              <h2 className={styles.modalHeaderTitle}>
                <Sparkles size={24} style={{ color: "var(--color-purple)", filter: "drop-shadow(0 0 8px rgba(107, 46, 202, 0.4))" }} />
                {selectedInterview.interview_type} Configuration
              </h2>
              <div className={styles.modalHeaderMeta}>
                <span>Job Role Assessment</span>
                <span style={{ color: "#d1d5db" }}>|</span>
                <span className={`${styles.difficultyBadge} ${styles[selectedInterview.difficulty_tier] || ''}`}>
                  {selectedInterview.difficulty_tier}
                </span>
              </div>
            </div>

            {/* 2-Column Dashboard Layout */}
            <div className={styles.selectorLayout}>
              
              {/* Left Column: Timeline Attempt History */}
              <div className={styles.historySection}>
                <h3 className={styles.historySectionTitle}>
                  <Clock size={18} style={{ color: "#4b5563" }} />
                  Attempt History ({attemptHistory.length})
                </h3>
                <div className={styles.historyTimeline}>
                  {attemptHistory.map((attempt, index) => {
                    const isOriginal = !attempt.parent_id;
                    const isCompleted = attempt.status === "completed";
                    const attemptDate = new Date(attempt.created_at).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    return (
                      <div key={attempt.id} className={styles.timelineItem}>
                        {/* Timeline Node Icon indicating status */}
                        <div className={`${styles.timelineNode} ${isCompleted ? styles.completed : attempt.status === "in-progress" || attempt.status === "in_progress" ? styles.in_progress : styles.scheduled}`} />
                        
                        <div className={`${styles.timelineContent} ${isCompleted ? styles.completed : ''}`}>
                          <div className={styles.timelineHeader}>
                            <div className={styles.timelineTitleArea}>
                              <div className={styles.timelineTitle}>
                                Attempt #{index + 1}
                              </div>
                              <div className={styles.timelineBadges}>
                                <span className={styles.attemptBadge}>
                                  {isOriginal ? "Original" : "Retake"}
                                </span>
                                <span className={`${styles.modeBadge} ${attempt.mode === "PREP" ? styles.prepMode : styles.challengeMode}`}>
                                  {attempt.mode === "PREP" ? "Practice Prep" : "Challenge"}
                                </span>
                              </div>
                            </div>
                            <div className={styles.timelineDate}>
                              <Clock size={12} />
                              {attemptDate}
                            </div>
                          </div>

                          <div className={styles.timelineBody}>
                            <span className={`${styles.timelineStatusText} ${isCompleted ? styles.completed : attempt.status === "in-progress" || attempt.status === "in_progress" ? styles.in_progress : styles.scheduled}`}>
                              {isCompleted && <CheckCircle2 size={12} />}
                              {attempt.status}
                            </span>
                            
                            {isCompleted && (
                              <div className={styles.timelineMetrics}>
                                <div className={styles.timelineScoreRow}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                                    <Award size={14} style={{ color: "#8b5cf6" }} /> Overall Score:
                                  </span>
                                  <strong className={styles.timelineScoreVal}>{attempt.total_score || 0}%</strong>
                                </div>
                                <div className={styles.timelineMetricsGrid}>
                                  <div>
                                    <span>Accuracy</span>
                                    <strong>{attempt.accuracy_score || 0}%</strong>
                                  </div>
                                  <div>
                                    <span>Fluency</span>
                                    <strong>{attempt.fluency_score || 0}%</strong>
                                  </div>
                                  <div>
                                    <span>WPM</span>
                                    <strong>{attempt.calculated_wpm || 0}</strong>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className={styles.timelineActions}>
                            {isCompleted ? (
                              <button
                                onClick={() => router.push(`/dashboard/interview/${attempt.id}`)}
                                className={`${styles.timelineBtn} ${styles.viewReport}`}
                              >
                                View Performance Audit <ChevronRight size={14} />
                              </button>
                            ) : (
                              <button
                                onClick={() => router.push(`/dashboard/interview/${attempt.id}`)}
                                className={`${styles.timelineBtn} ${styles.resumeSession}`}
                              >
                                <Play size={12} fill="currentColor" /> Resume Session Attempt
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Configure / Launch Session */}
              <div className={styles.configSection}>
                <div>
                  <h3 className={styles.configSectionTitle}>
                    <Plus size={18} style={{ color: "#4b5563" }} />
                    {selectedInterview.status === "completed" ? "Start a New Attempt" : "Configure Session"}
                  </h3>

                  <div className={styles.optionCardsGroup}>
                    {/* Option A: Start Challenge Mode */}
                    <div 
                      className={`${styles.optionCard} ${selectedMode === "CHALLENGE" ? styles.active : ''}`}
                      onClick={() => setSelectedMode("CHALLENGE")}
                    >
                      <div className={styles.optionCardHeader}>
                        <input
                          type="radio"
                          name="session_mode"
                          checked={selectedMode === "CHALLENGE"}
                          onChange={() => setSelectedMode("CHALLENGE")}
                          className={styles.optionRadio}
                        />
                        <div className={styles.optionTitle}>
                          🏆 {selectedInterview.status === "completed" ? "Retake Interview (Challenge)" : "Live AI-Voice Challenge"}
                        </div>
                      </div>
                      <p className={styles.optionDescription}>
                        Interact in real-time with our conversational AI voice interviewer. {selectedInterview.status === "completed" ? "Conduct the retake using the exact same questions from your 1st session!" : "Dynamically builds unique questions tailored to this role."}
                      </p>
                    </div>

                    {/* Option B: Prep Teleprompter Mode */}
                    <div 
                      className={`${styles.optionCard} ${selectedMode === "PREP" ? styles.active : ''}`}
                      onClick={() => setSelectedMode("PREP")}
                    >
                      <div className={styles.optionCardHeader}>
                        <input
                          type="radio"
                          name="session_mode"
                          checked={selectedMode === "PREP"}
                          onChange={() => setSelectedMode("PREP")}
                          className={styles.optionRadio}
                        />
                        <div className={styles.optionTitle}>
                          📝 Practice Answers (Prep Mode)
                        </div>
                      </div>
                      <p className={styles.optionDescription}>
                        Generate a spoken script of ideal answers customized directly using your **selected resume** and previous challenge transcripts. Practice speech, speed (WPM), clarity, and delivery accuracy on screen!
                      </p>

                      {selectedMode === "PREP" && (
                        <div className={styles.resumeSelectorWrapper} onClick={e => e.stopPropagation()}>
                          <label className={styles.resumeSelectorLabel}>Select Resume Context</label>
                          {atsScores.length === 0 ? (
                            <div className={styles.resumeWarning}>
                              ⚠️ No resumes scanned yet. Please upload/scan a resume first to personalize the script answers.
                            </div>
                          ) : (
                            <select
                              value={selectedResumeId}
                              onChange={(e) => setSelectedResumeId(e.target.value)}
                              className={styles.resumeSelect}
                            >
                              <option value="">-- Choose Resume Profile --</option>
                              {atsScores.map(ats => (
                                <option key={ats.id} value={ats.id}>
                                  ATS Match (Score: {ats.ats_score}% - {new Date(ats.created_at).toLocaleDateString()})
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleLaunchSession}
                  disabled={isLaunching || (selectedMode === "PREP" && !selectedResumeId)}
                  className={styles.enterRoomBtn}
                >
                  {isLaunching ? (
                    <Loader2 className={styles.spin} size={20} />
                  ) : (
                    <>
                      Enter Practice Room <ChevronRight size={18} />
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {isTestModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setTestModalOpen(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setTestModalOpen(false)}><X size={20} /></button>
            <h2 className={styles.modalTitle}>Create Written Test</h2>
            <form onSubmit={handleCreateWrittenTest}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Category</label>
                <select name="category" className={styles.select}>
                  <option value="TECHNICAL">Technical</option>
                  <option value="HR">HR</option>
                </select>
              </div>
              <button type="submit" className={styles.submitBtn} style={{background: 'var(--color-green)'}} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className={styles.spin} /> : "Create & Attach"}
              </button>
            </form>
          </div>
        </div>
      )}

      {isAtsModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setAtsModalOpen(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setAtsModalOpen(false)}><X size={20} /></button>
            <h2 className={styles.modalTitle}>Upload Resume for ATS</h2>
            <form onSubmit={handleCreateAts}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Resume PDF</label>
                <input type="file" accept=".pdf" className={styles.input} required />
              </div>
              <button type="submit" className={styles.submitBtn} style={{background: 'var(--color-orange)'}} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className={styles.spin} /> : "Upload & Attach"}
              </button>
            </form>
          </div>
        </div>
      )}

      {isSettingsModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setSettingsModalOpen(false)}>
          <div className={`${styles.modalContent} ${styles.settingsModal}`} onClick={e => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setSettingsModalOpen(false)}>
              <X size={20} />
            </button>
            <h2 className={styles.modalTitle}>Job Role Settings</h2>
            
            <div className={styles.editModalLayout}>
              {/* Left Column: Edit Job Fields */}
              <form onSubmit={handleUpdateJobRole} className={styles.formSection}>
                <h3 className={styles.sectionSubTitle}>
                  <Briefcase size={18} /> Role Details
                </h3>

                <div className={styles.inputGroup} style={{ marginBottom: '0.8rem' }}>
                  <label className={styles.label}>Job Title *</label>
                  <input
                    type="text"
                    required
                    value={editedTitle}
                    onChange={e => setEditedTitle(e.target.value)}
                    className={styles.input}
                    placeholder="e.g. Senior React Developer"
                  />
                </div>

                <div className={styles.inputGroup} style={{ marginBottom: '0.8rem' }}>
                  <label className={styles.label}>Company Name</label>
                  <input
                    type="text"
                    value={editedCompany}
                    onChange={e => setEditedCompany(e.target.value)}
                    className={styles.input}
                    placeholder="e.g. Acme Corp"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.8rem' }}>
                  <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
                    <label className={styles.label}>Location</label>
                    <input
                      type="text"
                      value={editedLocation}
                      onChange={e => setEditedLocation(e.target.value)}
                      className={styles.input}
                      placeholder="e.g. Remote"
                    />
                  </div>
                  <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
                    <label className={styles.label}>Salary Range</label>
                    <input
                      type="text"
                      value={editedSalary}
                      onChange={e => setEditedSalary(e.target.value)}
                      className={styles.input}
                      placeholder="e.g. $120k - $140k"
                    />
                  </div>
                </div>

                <div className={styles.inputGroup} style={{ marginBottom: '0.8rem' }}>
                  <label className={styles.label}>Company Website</label>
                  <input
                    type="url"
                    value={editedWebsite}
                    onChange={e => setEditedWebsite(e.target.value)}
                    className={styles.input}
                    placeholder="e.g. https://acme.com"
                  />
                </div>

                <div className={styles.inputGroup} style={{ marginBottom: '0.8rem' }}>
                  <label className={styles.label}>Necessary Skills (comma separated)</label>
                  <input
                    type="text"
                    value={editedSkills}
                    onChange={e => setEditedSkills(e.target.value)}
                    className={styles.input}
                    placeholder="React, TypeScript, Next.js, Node.js"
                  />
                </div>

                <div className={styles.inputGroup} style={{ marginBottom: '1.2rem' }}>
                  <label className={styles.label}>Job Description</label>
                  <textarea
                    value={editedDescription}
                    onChange={e => setEditedDescription(e.target.value)}
                    className={styles.textarea}
                    placeholder="Describe the responsibilities, requirements, and scope of this role..."
                  />
                </div>

                <button type="submit" className={styles.submitBtn} disabled={isSavingJob}>
                  {isSavingJob ? <Loader2 className={styles.spin} /> : "Update Details"}
                </button>
              </form>

              {/* Right Column: Resume Management */}
              <div className={styles.resumeSection}>
                <h3 className={styles.sectionSubTitle}>
                  <FileText size={18} /> Manage Resumes
                </h3>
                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '-0.5rem', lineHeight: '1.4' }}>
                  Upload resume PDF profiles to contextualize practice sessions or test compatibility scores.
                </p>

                {/* Resume List */}
                <div className={styles.resumeList}>
                  {atsScores.length === 0 ? (
                    <div style={{ padding: '1.5rem 1rem', textAlign: 'center', background: '#f9fafb', borderRadius: '12px', border: '1px solid #f3f4f6', color: '#888', fontSize: '0.85rem' }}>
                      No resumes uploaded yet.
                    </div>
                  ) : (
                    atsScores.map((res: any) => {
                      const fileName = res.file_path.split('/').pop()?.replace(/^\d+_[a-z0-9]+_/, '') || 'resume.pdf';
                      return (
                        <div key={res.id} className={styles.resumeItem}>
                          <div className={styles.resumeInfo}>
                            <Paperclip size={16} style={{ color: 'var(--color-purple)', flexShrink: 0 }} />
                            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{fileName}</div>
                              <div className={styles.resumeMeta}>
                                Match: {res.ats_score}% | {new Date(res.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => handleDeleteResume(res.id, res.file_path)}
                            disabled={deletingResumeId === res.id}
                            title="Remove Resume"
                          >
                            {deletingResumeId === res.id ? (
                              <Loader2 size={16} className={styles.spin} />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Upload Section */}
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem', color: '#333' }}>
                    Upload New Resume
                  </h4>
                  <div className={styles.uploadWrapper}>
                    <Upload size={24} className={styles.uploadIcon} />
                    <div className={styles.uploadText}>
                      <strong>Click to upload</strong> or drag PDF here
                    </div>
                    <input
                      type="file"
                      accept=".pdf"
                      disabled={isUploadingResume}
                      onChange={handleResumeUpload}
                      className={styles.fileInput}
                    />
                  </div>
                  {isUploadingResume && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-purple)', marginTop: '0.5rem' }}>
                      <Loader2 size={14} className={styles.spin} />
                      <span>Uploading to Supabase Storage...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
