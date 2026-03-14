'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useConfetti } from '@/context/ConfettiContext';
import api from '@/api';
import { User, Mail, MapPin, GraduationCap, Briefcase, IndianRupee, Save, CheckCircle, DollarSign } from 'lucide-react';
import Link from 'next/link';

export default function Profile() {
  const { user: authUser, setUser: setAuthUser } = useAuth();
  const { triggerConfetti } = useConfetti();
  
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    education_level: 'Undergraduate',
    state: '',
    category: '',
    income_level: '',
    sats_id: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/profile');
        setProfile({
          full_name: data.full_name,
          email: data.email,
          education_level: data.education_level || 'Undergraduate',
          state: data.state || '',
          category: data.category || '',
          income_level: data.income_level || '',
          sats_id: data.sats_id || ''
        });
      } catch (err) {
        console.error('Profile fetch error:', err);
        setError('Failed to load profile. Please ensure you are logged in.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);

    try {
      const { data } = await api.put('/profile', {
        full_name: profile.full_name,
        education_level: profile.education_level,
        state: profile.state || null,
        category: profile.category || null,
        income_level: profile.income_level || null
      });
      setAuthUser(prev => ({ ...prev, full_name: data.full_name }));
      setSuccess(true);
      triggerConfetti(4000, 500);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div style={{ padding: '4rem 0', background: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          
          <div className="flex-between" style={{ marginBottom: '3rem' }}>
            <div className="d-flex align-items-center" style={{ gap: '1.5rem', justifyContent: 'flex-start' }}>
              <div style={{ background: 'var(--icon-bg)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', flexShrink: 0 }}>
                <User size={40} color="var(--accent-blue)" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <h1 className="heading-lg" style={{ margin: 0 }}>Your Profile</h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Manage your personal details and tracking ID.</p>
                {profile.sats_id && (
                  <div style={{ marginTop: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 112, 243, 0.05)', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(0, 112, 243, 0.1)' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>SATS ID:</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-blue)', letterSpacing: '0.05em' }}>{profile.sats_id}</span>
                  </div>
                )}
              </div>
            </div>
            
            {authUser?.role === 'admin' && (
               <Link href="/admin" className="btn btn-secondary">
                 Admin Dashboard
               </Link>
            )}
          </div>

          {loading ? (
            <div className="glass-panel skeleton" style={{ height: '500px' }}></div>
          ) : (
            <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '3rem' }}>
              
              {success && (
              <div style={{ background: 'rgba(52, 199, 89, 0.1)', color: '#34C759', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(52, 199, 89, 0.2)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="animate-fade-in">
                <CheckCircle size={20} />
                Profile updated successfully! ScholaRise is now better personalized for you.
              </div>
            )}
            
            {error && (
                <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(255, 45, 85, 0.2)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <p style={{ margin: 0 }}>{error}</p>
                  <button onClick={() => window.location.reload()} className="btn btn-secondary" style={{ width: 'fit-content', fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Retry</button>
                </div>
              )}
              

              <div className="grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="full_name">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input id="full_name" name="full_name" type="text" className="input-field" style={{ paddingLeft: '2.75rem' }} value={profile.full_name} onChange={handleChange} required />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="email">Email Address <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(Cannot be changed)</span></label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="email" className="input-field" style={{ paddingLeft: '2.75rem', opacity: 0.5 }} value={profile.email} readOnly disabled />
                  </div>
                </div>
              </div>

              <h3 className="heading-sm" style={{ marginBottom: '1.5rem', marginTop: '2.5rem', paddingTop: '2.5rem', borderTop: '1px solid var(--border-color)' }}>
                Eligibility Preferences
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9375rem' }}>Providing these details helps us suggest more accurate scholarships in the future.</p>

              <div className="grid-cols-2" style={{ gap: '1.5rem' }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="education_level">Current Education Level</label>
                  <div style={{ position: 'relative' }}>
                    <GraduationCap size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <select id="education_level" name="education_level" className="input-field" style={{ paddingLeft: '2.75rem', appearance: 'none' }} value={profile.education_level} onChange={handleChange}>
                      <option value="School">School (Class 1-12)</option>
                      <option value="Undergraduate">Undergraduate</option>
                      <option value="Postgraduate">Postgraduate</option>
                      <option value="Ph.D.">Ph.D.</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="state">State</label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <select id="state" name="state" className="input-field" style={{ paddingLeft: '2.75rem', appearance: 'none' }} value={profile.state} onChange={handleChange}>
                      <option value="">Select State</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Gujarat">Gujarat</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="category">Category</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <select id="category" name="category" className="input-field" style={{ paddingLeft: '2.75rem', appearance: 'none' }} value={profile.category} onChange={handleChange}>
                      <option value="">Select Category</option>
                      <option value="General">General</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="Minority">Minority</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="income_level">Annual Family Income (₹)</label>
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input id="income_level" name="income_level" type="text" className="input-field" style={{ paddingLeft: '2.75rem' }} placeholder="e.g. 2,50,000" value={profile.income_level} onChange={handleChange} />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={saving} className="btn btn-gradient">
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
