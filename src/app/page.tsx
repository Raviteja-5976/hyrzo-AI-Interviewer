import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/Navbar';
import { FAQAccordion } from '@/components/FAQAccordion';

export default function Home() {
  return (
    <>
      <div className="container">
        {/* Navbar */}
        <Navbar />

        {/* Hero Section */}
        <section className="section hero">
          <div className="hero-content">
            <div>
              <h1 className="hero-title">
                Master Interviews With <br />
                <span className="gradient-text-purple">AI-Powered</span> Mock Interviews
              </h1>
              <p className="hero-subtitle">
                Get instant feedback on your answers, pronunciation, confidence, speaking pace, resume ATS score, and coding performance.
              </p>
              <div className="flex gap-4">
                <button className="btn btn-glow" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Start Free Interview</button>
                <button className="btn btn-secondary flex items-center gap-2" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                  Watch Demo
                </button>
              </div>
              <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', color: '#666', fontSize: '0.9rem' }}>
                <div className="flex items-center gap-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  No credit card required
                </div>
                <div className="flex items-center gap-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Instant feedback
                </div>
              </div>
            </div>
            
            <div className="hero-visual ai-glow glass-panel" style={{ padding: '0' }}>
              {/* Fake UI for Hero Visual */}
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="flex items-center gap-2">
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff5f56' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ffbd2e' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#27c93f' }}></div>
                </div>
                <div className="waveform">
                  <div className="wave-bar"></div><div className="wave-bar"></div><div className="wave-bar"></div><div className="wave-bar"></div><div className="wave-bar"></div>
                </div>
              </div>
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="message-ai">Hello! I am your AI Interviewer. Please explain REST APIs.</div>
                <div className="message-user">REST APIs are an architectural style for an application program interface...</div>
                
                <div style={{ marginTop: 'auto', background: '#ffffff', borderRadius: '12px', padding: '1rem', border: '1px solid var(--glass-border)' }}>
                  <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '0.5rem' }}>Live Analytics</div>
                  <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.9rem' }}>Communication</span>
                    <span style={{ color: 'var(--color-green)', fontWeight: 600 }}>92%</span>
                  </div>
                  <div className="score-meter"><div className="score-fill" style={{ width: '92%' }}></div></div>
                  
                  <div className="flex justify-between items-center" style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.9rem' }}>Confidence</span>
                    <span style={{ color: 'var(--color-blue)', fontWeight: 600 }}>85%</span>
                  </div>
                  <div className="score-meter"><div className="score-fill" style={{ width: '85%', background: 'var(--color-blue)' }}></div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof / Stats Section */}
        <section className="section" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
          <div className="stats-grid glass-panel">
            <div>
              <div className="stat-value">10,000+</div>
              <div className="stat-label">Practice Interviews</div>
            </div>
            <div>
              <div className="stat-value">95%</div>
              <div className="stat-label">Improved Confidence</div>
            </div>
            <div>
              <div className="stat-value">500+</div>
              <div className="stat-label">Interview Questions</div>
            </div>
            <div>
              <div className="stat-value pulse" style={{ color: 'var(--color-purple)' }}>Real-Time</div>
              <div className="stat-label">AI Feedback</div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem', color: '#666', fontSize: '0.95rem' }}>
            Built for students & developers. Practice technical & HR interviews.
          </div>
        </section>

        {/* Live Demo Preview Section */}
        <section id="demo" className="section">
          <h2 className="section-title">See It In <span className="gradient-text-purple">Action</span></h2>
          <p className="section-subtitle">Experience our AI interviewer with real-time feedback and dynamic scoring.</p>
          
          <div className="demo-container ai-glow">
            <div className="demo-header">
              <div className="flex items-center gap-4">
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--color-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>AI</div>
                <div>
                  <div style={{ fontWeight: 600 }}>Technical Interview</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>Software Engineer Role</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="pulse" style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-green)' }}></div>
                <span style={{ fontSize: '0.9rem', color: '#666' }}>Live Analysis</span>
              </div>
            </div>
            <div className="demo-body">
              <div className="message-ai">Can you explain the difference between processes and threads?</div>
              <div className="message-user">A process is an executing instance of an application. A thread is a path of execution within a process. Also, a process can contain multiple threads.</div>
              
              <div className="glass-panel" style={{ marginTop: 'auto', padding: '1.5rem', display: 'flex', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem' }}>Instant Feedback</div>
                  <div className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <span style={{ fontSize: '0.95rem' }}>Clear and concise answer.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    <span style={{ fontSize: '0.95rem' }}>Tip: Mention memory sharing differences.</span>
                  </div>
                </div>
                <div style={{ width: '200px' }}>
                  <div className="flex justify-between items-center" style={{ marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.85rem' }}>Technical Accuracy</span>
                    <span style={{ color: 'var(--color-green)', fontWeight: 600 }}>91%</span>
                  </div>
                  <div className="score-meter" style={{ marginBottom: '1rem' }}><div className="score-fill" style={{ width: '91%' }}></div></div>
                  
                  <div className="flex justify-between items-center" style={{ marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.85rem' }}>Speaking Pace</span>
                    <span style={{ color: 'var(--color-blue)', fontWeight: 600 }}>Perfect</span>
                  </div>
                  <div className="score-meter"><div className="score-fill" style={{ width: '100%', background: 'var(--color-blue)' }}></div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Analysis Features Section */}
        <section id="features" className="section">
          <h2 className="section-title">Deep <span className="gradient-text-purple">Intelligence</span></h2>
          <p className="section-subtitle">Our AI doesn't just listen—it analyzes every aspect of your performance.</p>
          
          <div className="bento-grid">
            {/* Item 0: Speaking Pace Analysis */}
            <div className="glass-panel feature-card bento-item-0 bento-color-0" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem' }}>
              <div style={{ maxWidth: '60%' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 600 }}>Speaking Pace Analysis</h3>
                <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Detects whether you speak too fast or too slow.</p>
              </div>
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--color-blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-blue))' }}>
                <polyline points="2 12 6 12 10 4 14 20 18 12 22 12"></polyline>
              </svg>
            </div>

            {/* Item 1: Pronunciation Analysis */}
            <div className="glass-panel feature-card bento-item-1 bento-color-1" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem 1rem' }}>
              <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 12px var(--color-green))', marginBottom: '1.5rem' }}>
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="22"></line>
              </svg>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 600 }}>Pronunciation Analysis</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Analyzes pronunciation confidence and clarity.</p>
            </div>

            {/* Item 2: Pause & Filler Detection */}
            <div className="glass-panel feature-card bento-item-2 bento-color-2" style={{ padding: '1.25rem' }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 6px var(--color-orange))', marginBottom: '0.75rem' }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="10" y1="15" x2="10" y2="9"></line>
                <line x1="14" y1="15" x2="14" y2="9"></line>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Pause & Filler Detection</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.8rem' }}>Tracks "um", "uh", hesitation, and silence patterns.</p>
            </div>

            {/* Item 3: Answer Quality Scoring */}
            <div className="glass-panel feature-card bento-item-3 bento-color-3" style={{ padding: '1.25rem' }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-purple)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 6px var(--color-purple))', marginBottom: '0.75rem' }}>
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Answer Quality Scoring</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.8rem' }}>AI evaluates technical correctness and communication quality.</p>
            </div>

            {/* Item 4: Confidence Analysis */}
            <div className="glass-panel feature-card bento-item-4 bento-color-4" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '2rem', padding: '1.5rem' }}>
              <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="var(--color-dark-blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-dark-blue))', flexShrink: 0 }}>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Confidence Analysis</h3>
                <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Measures confidence through speech patterns and delivery, helping you sound more authoritative.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Interview Types Section */}
        <section className="section">
          <h2 className="section-title">Practice <span className="gradient-text-purple">Any Role</span></h2>
          <p className="section-subtitle">From behavioral HR questions to complex system design.</p>
          
          <div className="cards-grid">
            {/* Box 0: HR Interview */}
            <div className="glass-panel feature-card role-color-0">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-orange))', marginBottom: '1rem' }}>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>HR Interview</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Behavioral questions, culture fit, and soft skills assessment.</p>
            </div>
            
            {/* Box 1: Technical Interview */}
            <div className="glass-panel feature-card role-color-1">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-blue))', marginBottom: '1rem' }}>
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Technical Interview</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Role-specific technical interviews for engineers and data scientists.</p>
            </div>
            
            {/* Box 2: Coding Interview */}
            <div className="glass-panel feature-card role-color-2">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-green))', marginBottom: '1rem' }}>
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Coding Interview</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Live coding challenges with real-time feedback on logic.</p>
            </div>
            
            {/* Box 3: System Design */}
            <div className="glass-panel feature-card role-color-3">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-purple)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-purple))', marginBottom: '1rem' }}>
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>System Design</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Architecture discussions and scalability problem solving.</p>
            </div>
            
            {/* Box 4: Communication Practice */}
            <div className="glass-panel feature-card role-color-4">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-dark-blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-dark-blue))', marginBottom: '1rem' }}>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z"></path>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Communication Practice</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>Dedicated speaking and confidence analysis sessions.</p>
            </div>
            
            {/* Box 5: Custom Interviews */}
            <div className="glass-panel feature-card role-color-5">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px #e11d48)', marginBottom: '1rem' }}>
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Custom Interviews</h3>
              <p style={{ color: '#666', lineHeight: 1.4, fontSize: '0.85rem' }}>User-defined topics and specific company targeting.</p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="section" style={{ background: 'rgba(107, 46, 202, 0.03)', borderRadius: 'var(--radius)' }}>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Three simple steps to interview mastery.</p>
          
          <div className="steps-grid">
            <div className="step-card glass-panel">
              <div className="step-number" style={{ color: 'var(--color-blue)', borderColor: 'var(--color-blue)' }}>1</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 600 }}>Upload Resume & Choose</h3>
              <p style={{ color: '#666', lineHeight: 1.5 }}>Select your role, difficulty level, and interview type. Let our AI tailor the experience to you.</p>
            </div>
            <div className="step-card glass-panel">
              <div className="step-number" style={{ color: 'var(--color-purple)', borderColor: 'var(--color-purple)' }}>2</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 600 }}>Talk With AI</h3>
              <p style={{ color: '#666', lineHeight: 1.5 }}>Engage in a voice interaction, use our coding editor, and view the live transcript.</p>
            </div>
            <div className="step-card glass-panel">
              <div className="step-number" style={{ color: 'var(--color-green)', borderColor: 'var(--color-green)' }}>3</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 600 }}>Get Detailed Feedback</h3>
              <p style={{ color: '#666', lineHeight: 1.5 }}>Review your ATS score, speaking analysis, answer quality, and actionable suggestions.</p>
            </div>
          </div>
        </section>

        {/* ATS Resume Checker Section */}
        <section className="section">
          <div className="hero-content">
            <div className="glass-panel ai-glow-green" style={{ padding: '3rem', textAlign: 'center' }}>
              <div className="ats-score-circle">
                85
              </div>
              <div style={{ color: 'var(--color-green)', fontWeight: 600, marginBottom: '1rem' }}>Great Match!</div>
              <div style={{ textAlign: 'left', background: '#ffffff', padding: '1rem', borderRadius: '12px' }}>
                <div className="flex items-center justify-between" style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  <span>Keyword Match</span>
                  <span style={{ color: 'var(--color-green)' }}>High</span>
                </div>
                <div className="flex items-center justify-between" style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  <span>Formatting</span>
                  <span style={{ color: 'var(--color-green)' }}>Pass</span>
                </div>
                <div className="flex items-center justify-between" style={{ fontSize: '0.9rem' }}>
                  <span>Missing Skills</span>
                  <span style={{ color: 'var(--color-orange)' }}>Docker, AWS</span>
                </div>
              </div>
            </div>
            <div>
              <h2 className="section-title" style={{ textAlign: 'left' }}>Optimize Your Resume For <span style={{ color: 'var(--color-green)' }}>ATS Systems</span></h2>
              <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '2rem', lineHeight: 1.6 }}>
                Don't get rejected by a robot. Our ATS checker analyzes your resume against job descriptions to ensure you pass the initial screen.
              </p>
              <ul className="check-list">
                <li>Instant ATS Score Prediction</li>
                <li>Keyword match percentage</li>
                <li>Missing skills identification</li>
                <li>Formatting analysis</li>
                <li>AI-powered improvement suggestions</li>
              </ul>
              <button className="btn btn-secondary">Check Resume Score</button>
            </div>
          </div>
        </section>

        {/* Performance Analytics Section */}
        <section className="section">
          <h2 className="section-title">Track Your <span className="gradient-text-purple">Growth</span></h2>
          <p className="section-subtitle">Visualize your progress and pinpoint exactly what needs work.</p>
          
          <div className="glass-panel" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div style={{ borderRight: '1px solid var(--glass-border)', paddingRight: '2rem' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Confidence Over Time</div>
              {/* Fake Chart */}
              <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                {[40, 55, 45, 60, 75, 82, 95].map((h, i) => (
                  <div key={i} style={{ flex: 1, background: `linear-gradient(0deg, var(--color-purple) ${h}%, transparent 100%)`, height: '100%', borderRadius: '4px 4px 0 0', opacity: 0.8 }}></div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', color: '#666', fontSize: '0.8rem' }}>
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
              </div>
            </div>
            <div className="flex-col gap-4 justify-center">
              <div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>Top Strength</div>
                <div style={{ fontWeight: 600, color: 'var(--color-green)' }}>Technical Accuracy</div>
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>Needs Work</div>
                <div style={{ fontWeight: 600, color: 'var(--color-orange)' }}>Filler Words (um, uh)</div>
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>Interviews Completed</div>
                <div style={{ fontWeight: 600, fontSize: '1.5rem' }}>14</div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="section" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-subtitle">Everything you need to know about the product and billing.</p>
          
          <FAQAccordion />
        </section>

        {/* Final CTA Section */}
        <section className="section" style={{ textAlign: 'center', padding: '8rem 0' }}>
          <h2 className="hero-title" style={{ fontSize: '3rem' }}>Ready To Crack Your Next Interview?</h2>
          <p className="hero-subtitle" style={{ maxWidth: '600px', margin: '0 auto 2.5rem' }}>
            Join thousands of users who have improved their confidence and landed their dream jobs using HYRZO interview.
          </p>
          <button className="btn btn-glow" style={{ padding: '1rem 2.5rem', fontSize: '1.2rem' }}>Start Free Interview</button>
        </section>

        {/* Footer */}
        <footer>
          <div className="footer-content">
            <div>
              <div className="flex items-center gap-2" style={{ marginBottom: '1rem' }}>
                <Image src="/hyrzo-logo.png" alt="Hyrzo Logo" width={24} height={24} style={{ objectFit: 'contain' }} />
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111' }}>HYRZO interview</span>
              </div>
              <p>AI-Powered Mock Interviews & ATS Resume Checker</p>
            </div>
            <div className="footer-links">
              <Link href="#">Terms</Link>
              <Link href="#">Privacy</Link>
              <Link href="#">Contact</Link>
              <Link href="#">Socials</Link>
              <Link href="#">Docs</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
