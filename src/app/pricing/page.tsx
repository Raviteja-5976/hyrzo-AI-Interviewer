import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/Navbar';
import { PricingSection } from '@/components/PricingSection';

export default function PricingPage() {
  return (
    <>
      <div className="container">
        {/* Navbar */}
        <Navbar />

        {/* Pricing Section */}
        <PricingSection />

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
