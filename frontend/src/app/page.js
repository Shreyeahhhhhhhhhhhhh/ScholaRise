import Link from 'next/link';
import { Search, MapPin, DollarSign, Brain, GraduationCap, ChevronRight, Trophy, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Split Screen Hero Section */}
      <section className="split-layout">
        <div className="split-content relative overflow-hidden" style={{ position: 'relative' }}>
          
          <div className="hero-glow" style={{ position: 'absolute', top: '-10%', left: '-10%', width: '120%', height: '120%', zIndex: 0, opacity: 0.4 }}></div>
        
          <div style={{ maxWidth: '600px', zIndex: 10, position: 'relative' }}>
            <div className="badge badge-pink animate-slide-up" style={{ marginBottom: '1.5rem', animationDelay: '0.1s' }}>
              Transform Your Future
            </div>
            <h1 className="heading-xl animate-slide-up" style={{ marginBottom: '1.5rem', animationDelay: '0.2s' }}>
              Find The Perfect <br/>
              <span className="text-gradient">Scholarship</span> Today.
            </h1>
            <p className="animate-slide-up" style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '2.5rem', maxWidth: '480px', animationDelay: '0.3s' }}>
              Direct access to ₹10,000+ crores in Indian government and private scholarships. Stop searching, start applying.
            </p>
            
            {/* Quick Search Box */}
            <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', animationDelay: '0.4s' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link href="/scholarships?category=Merit" className="badge badge-blue">Merit Based</Link>
                <Link href="/scholarships?category=Means" className="badge badge-yellow">Means Based</Link>
                <Link href="/scholarships?category=Women" className="badge badge-pink">For Women</Link>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Link href="/scholarships" className="btn btn-gradient" style={{ flex: 1, padding: '1rem' }}>
                  Browse All <ChevronRight size={18} />
                </Link>
              </div>
            </div>
            
            <div className="animate-slide-up" style={{ marginTop: '3rem', display: 'flex', gap: '2rem', animationDelay: '0.5s' }}>
              <div>
                <h4 className="heading-md" style={{ color: 'var(--text-primary)' }}>15+</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Verified Programs</p>
              </div>
              <div style={{ width: '1px', background: 'var(--border-color)' }}></div>
              <div>
                <h4 className="heading-md text-gradient-pink">₹500Cr+</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Fund Value</p>
              </div>
            </div>
          </div>
          
        </div>
        
        {/* Animated Brand Side */}
        <div className="split-brand flex-center">
          <div className="hero-glow"></div>
          <div className="glass-panel floating-animation pulse-glow" style={{ padding: '3.5rem', maxWidth: '420px', textAlign: 'center', position: 'relative', zIndex: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255, 255, 255, 0.05)' }}>
            <div style={{ background: 'var(--bg-primary)', padding: '2rem', borderRadius: '50%', display: 'inline-flex', marginBottom: '2.5rem', boxShadow: '0 0 60px rgba(0, 124, 240, 0.4)', border: '2px solid var(--gradient-start)', position: 'relative' }}>
               <div className="hero-glow" style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', zIndex: -1 }}></div>
              <GraduationCap size={84} className="text-gradient" />
            </div>
            <h2 className="heading-lg" style={{ marginBottom: '1.25rem', lineHeight: 1.1 }}>Your Future<br/><span className="text-gradient">Accelerated</span></h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              We've indexed thousands of opportunities so you can find your match in seconds. Start your journey with ScholaRise.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '6rem 0', background: 'var(--bg-primary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 className="heading-lg" style={{ marginBottom: '1rem' }}>Why Schola<span className="text-gradient">Rise</span>?</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
              We remove the friction from the scholarship finding and application process through intelligent matching and clean design.
            </p>
          </div>
          
          <div className="grid-cols-3">
            <div className="card">
              <div className="btn-icon" style={{ display: 'inline-flex', marginBottom: '1.5rem', background: 'rgba(10, 132, 255, 0.1)', color: 'var(--accent-blue)' }}>
                <Brain size={24} />
              </div>
              <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>AI Matching Score</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>Our algorithm analyzes your profile to give you a personalized match score for every scholarship.</p>
            </div>
            
            <div className="card">
              <div className="btn-icon" style={{ display: 'inline-flex', marginBottom: '1.5rem', background: 'rgba(255, 214, 10, 0.1)', color: 'var(--accent-yellow)' }}>
                <Trophy size={24} />
              </div>
              <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>Gamified Progress</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>Earn points, maintain streaks, unlock badges, and climb the leaderboard as you find scholarships.</p>
            </div>
            
            <div className="card">
              <div className="btn-icon" style={{ display: 'inline-flex', marginBottom: '1.5rem', background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)' }}>
                <Zap size={24} />
              </div>
              <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>Auto-Apply Prefill</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>Save time with our smart auto-apply feature that maps your profile data instantly to official applications.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section style={{ padding: '6rem 0', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)' }}>
        <div className="container flex-center text-center">
          <div style={{ maxWidth: '600px' }}>
            <h2 className="heading-lg" style={{ marginBottom: '1.5rem' }}>Ready to fund your education?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '2.5rem' }}>
              Join thousands of students who have already secured their academic future.
            </p>
            <div className="flex-center" style={{ gap: '1rem' }}>
              <Link href="/register" className="btn btn-gradient">Create Free Account</Link>
              <Link href="/scholarships" className="btn btn-secondary">Browse Scholarships</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
