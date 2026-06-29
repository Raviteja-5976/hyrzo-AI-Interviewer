"use client";

import { useState } from 'react';

const faqs = [
  { q: "How does the AI interviewer work?", a: "Our AI uses advanced large language models combined with speech recognition to simulate realistic interview scenarios, providing real-time feedback on your answers and delivery." },
  { q: "Can I practice coding interviews?", a: "Yes! The Pro plan includes live coding environments where the AI acts as your technical interviewer, assessing your logic, syntax, and problem-solving skills." },
  { q: "How accurate is the ATS score?", a: "Our ATS checker is built on the same algorithms used by major Applicant Tracking Systems (like Workday and Greenhouse) to ensure high accuracy in predicting your resume's success." },
  { q: "Does it support voice interviews?", a: "Absolutely. Voice interaction is a core feature, allowing the AI to analyze your speaking pace, pronunciation, and confidence levels." },
  { q: "Can I upload my resume?", a: "Yes, you can upload your resume in PDF or DOCX format for an instant ATS compatibility score and targeted improvement suggestions." },
  { q: "Do you support system design interviews?", a: "Yes, our AI is trained to conduct complex system design discussions, evaluating your architecture choices and scalability considerations." }
];

export function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {faqs.map((faq, i) => (
        <div 
          key={i} 
          className="glass-panel" 
          style={{ 
            padding: '1.5rem', 
            cursor: 'pointer', 
            transition: 'all 0.3s ease',
            border: openIndex === i ? '2px solid var(--color-purple)' : '2px solid var(--glass-border)'
          }}
          onClick={() => toggleFAQ(i)}
        >
          <div className="faq-question" style={{ fontSize: '1.1rem', fontWeight: 500, display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
            {faq.q}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: openIndex === i ? 'var(--color-purple)' : 'rgba(0, 0, 0, 0.05)',
              transition: 'all 0.3s ease',
              transform: openIndex === i ? 'rotate(180deg)' : 'rotate(0deg)',
              color: openIndex === i ? '#fff' : '#111',
              flexShrink: 0,
              marginLeft: '1rem'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>
          
          <div 
            style={{ 
              maxHeight: openIndex === i ? '200px' : '0', 
              opacity: openIndex === i ? 1 : 0,
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              marginTop: openIndex === i ? '1rem' : '0',
              color: '#666',
              lineHeight: 1.6
            }}
          >
            {faq.a}
          </div>
        </div>
      ))}
    </div>
  );
}
