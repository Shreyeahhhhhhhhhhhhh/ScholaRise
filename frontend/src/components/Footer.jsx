import Link from 'next/link';
import { GraduationCap, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', background: 'var(--bg-secondary)', padding: '4rem 0 2rem' }}>
      <div className="container">
        <div className="flex-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '3rem' }}>
          <div style={{ maxWidth: '300px' }}>
            <Link href="/" className="flex-center" style={{ gap: '0.75rem', justifyContent: 'flex-start', marginBottom: '1rem' }}>
              <GraduationCap size={28} className="text-gradient" color="var(--gradient-start)" />
              <span className="heading-md">Schola<span className="text-gradient">Rise</span></span>
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
              Empowering students to achieve their academic dreams by connecting them with life-changing scholarship opportunities across India.
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
            <div>
              <h4 style={{ marginBottom: '1.25rem', fontSize: '1rem' }}>Platform</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <li><Link href="/scholarships" className="nav-link" style={{ padding: 0 }}>Browse Scholarships</Link></li>
                <li><Link href="/login" className="nav-link" style={{ padding: 0 }}>Student Login</Link></li>
                <li><Link href="/register" className="nav-link" style={{ padding: 0 }}>Create Account</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 style={{ marginBottom: '1.25rem', fontSize: '1rem' }}>Legal</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <li><Link href="#" className="nav-link" style={{ padding: 0 }}>Privacy Policy</Link></li>
                <li><Link href="#" className="nav-link" style={{ padding: 0 }}>Terms of Service</Link></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="flex-between" style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '1rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            &copy; {new Date().getFullYear()} ScholaRise Portal. All rights reserved.
          </p>
          <div className="flex-center" style={{ gap: '1rem' }}>
            <a href="#" className="btn-icon"><Github size={20} /></a>
            <a href="#" className="btn-icon"><Twitter size={20} /></a>
            <a href="#" className="btn-icon"><Linkedin size={20} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
