'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Mail, Lock, ArrowRight, User, GraduationCap, CheckCircle2 } from 'lucide-react';
import Confetti from 'react-confetti';

export default function Register() {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    education_level: 'Undergraduate',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    // Set a timeout for the registration request to provide feedback if it's taking long
    const timeoutId = setTimeout(() => {
      setError('Registration is taking longer than expected. Please wait or check your internet connection.');
    }, 8000);

    try {
      await register(formData);
      clearTimeout(timeoutId);
      setSuccess(true);
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        setError('The server took too long to respond. Your account might have been created; please try logging in.');
      } else {
        setError(err.response?.data?.detail || 'Failed to register account. Please try again.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="split-layout">
      {success && <Confetti recycle={false} numberOfPieces={300} />}
      
      <div className="split-content" style={{ padding: '2rem 4rem' }}>
        <div style={{ width: '100%', maxWidth: '440px' }} className="animate-fade-in">
          <Link href="/" style={{ color: 'var(--text-secondary)', display: 'inline-block', marginBottom: '2rem', fontSize: '0.875rem' }}>
            &larr; Back to Home
          </Link>
          
          <h1 className="heading-lg" style={{ marginBottom: '0.5rem' }}>Create Account</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>Start your journey to fund your education.</p>
          
          {error && (
            <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', border: '1px solid rgba(255, 45, 85, 0.2)' }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label" htmlFor="full_name">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  id="full_name" name="full_name" type="text" 
                  className="input-field" style={{ paddingLeft: '2.75rem' }}
                  placeholder="Aditi Sharma"
                  value={formData.full_name} onChange={handleChange} required 
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  id="email" name="email" type="email" 
                  className="input-field" style={{ paddingLeft: '2.75rem' }}
                  placeholder="student@example.com"
                  value={formData.email} onChange={handleChange} required 
                />
              </div>
            </div>
            
            <div className="input-group">
              <label className="input-label" htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  id="password" name="password" type="password" 
                  className="input-field" style={{ paddingLeft: '2.75rem' }}
                  placeholder="••••••••" minLength="6"
                  value={formData.password} onChange={handleChange} required 
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="education_level">Current Education Level</label>
              <div style={{ position: 'relative' }}>
                <GraduationCap size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <select 
                  id="education_level" name="education_level"
                  className="input-field" style={{ paddingLeft: '2.75rem', appearance: 'none' }}
                  value={formData.education_level} onChange={handleChange}
                >
                  <option value="School">School (Class 1-12)</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Ph.D.">Ph.D.</option>
                </select>
              </div>
            </div>
            
            <button 
              type="submit" 
              className="btn btn-gradient" 
              style={{ width: '100%', marginTop: '1rem', padding: '1rem' }}
              disabled={isSubmitting || success}
            >
              {success ? (
                <><CheckCircle2 size={18} /> Account Created</>
              ) : isSubmitting ? (
                'Creating Account...'
              ) : (
                <><ArrowRight size={18} /> Create Account</>
              )}
            </button>
          </form>
          
          <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Already have an account? <Link href="/login" className="text-gradient">Log in</Link>
          </p>
        </div>
      </div>
      
      <div className="split-brand">
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(255, 0, 128, 0.1), rgba(0, 124, 240, 0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel" style={{ padding: '3rem', maxWidth: '400px' }}>
            <h3 className="heading-md text-gradient-pink" style={{ marginBottom: '1rem' }}>Zero Fake Scholarships.</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Every single listing on ScholaRise is verified against official government and private sponsor sources.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
