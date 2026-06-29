"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Briefcase, 
  Building, 
  Globe, 
  MapPin, 
  DollarSign, 
  Tags, 
  FileText,
  Save,
  Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import styles from "./add-job-role.module.css";

export default function AddJobRolePage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [formData, setFormData] = useState({
    title: "",
    company_name: "",
    company_website: "",
    location: "",
    expected_salary: "",
    skills_necessary: "",
    description: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.title) {
      setError("Job Title is required.");
      setLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError("You must be logged in to create a job role.");
        setLoading(false);
        return;
      }

      // Process skills into an array
      const skillsArray = formData.skills_necessary
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => skill !== "");

      const { data, error: insertError } = await supabase
        .from("job_roles")
        .insert({
          user_id: user.id,
          title: formData.title,
          description: formData.description,
          company_name: formData.company_name,
          company_website: formData.company_website,
          location: formData.location,
          expected_salary: formData.expected_salary,
          skills_necessary: skillsArray
        })
        .select();

      if (insertError) {
        throw insertError;
      }

      setSuccess("Job Role created successfully!");
      // Redirect after short delay
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
      
    } catch (err: any) {
      setError(err.message || "Failed to create job role.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Add New Job Role</h1>
        <p className={styles.subtitle}>Enter the details of the job you are targeting</p>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}
      {success && <div className={styles.successMsg}>{success}</div>}

      <div className={styles.formCard}>
        <form onSubmit={handleSubmit} className={styles.formGrid}>
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Job Title *</label>
            <div className={styles.inputWrapper}>
              <Briefcase size={18} className={styles.inputIcon} />
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Senior Frontend Engineer"
                className={styles.input}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Company Name</label>
            <div className={styles.inputWrapper}>
              <Building size={18} className={styles.inputIcon} />
              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                placeholder="e.g. Google"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Company Website</label>
            <div className={styles.inputWrapper}>
              <Globe size={18} className={styles.inputIcon} />
              <input
                type="url"
                name="company_website"
                value={formData.company_website}
                onChange={handleChange}
                placeholder="https://google.com"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Location</label>
            <div className={styles.inputWrapper}>
              <MapPin size={18} className={styles.inputIcon} />
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Remote, San Francisco"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Expected Salary</label>
            <div className={styles.inputWrapper}>
              <DollarSign size={18} className={styles.inputIcon} />
              <input
                type="text"
                name="expected_salary"
                value={formData.expected_salary}
                onChange={handleChange}
                placeholder="e.g. $120k - $150k"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Required Skills</label>
            <div className={styles.inputWrapper}>
              <Tags size={18} className={styles.inputIcon} />
              <input
                type="text"
                name="skills_necessary"
                value={formData.skills_necessary}
                onChange={handleChange}
                placeholder="React, TypeScript, Node.js"
                className={styles.input}
              />
            </div>
            <span className={styles.helperText}>Comma separated list of skills</span>
          </div>

          <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Job Description</label>
            <div className={styles.inputWrapper} style={{ alignItems: 'flex-start' }}>
              <FileText size={18} className={styles.inputIcon} style={{ top: '1.2rem' }} />
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Paste the full job description here..."
                className={styles.textarea}
              />
            </div>
          </div>

          <div className={styles.fullWidth}>
            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading ? <Loader2 size={20} className={styles.spin} /> : <Save size={20} />}
              {loading ? "Saving..." : "Save Job Role"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
