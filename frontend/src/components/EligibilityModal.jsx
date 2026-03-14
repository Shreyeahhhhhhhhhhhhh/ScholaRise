'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import api from '@/api';

export default function EligibilityModal({ scholarshipId, onClose }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    const check = async () => {
      try {
        const { data } = await api.post(`/eligibility-check?scholarship_id=${scholarshipId}`);
        setResult(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to check eligibility. Please complete your profile first.');
      } finally {
        setLoading(false);
      }
    };
    
    check();

    // Lock body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [scholarshipId]);

  if (!mounted) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={18} /></button>

        <h2 className="heading-md" style={{ marginBottom: '0.5rem' }}>Eligibility Check</h2>
        {result && <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9375rem' }}>{result.scholarship_title}</p>}

        {loading ? (
          <div className="flex-center" style={{ padding: '3rem', flexDirection: 'column', gap: '1rem' }}>
            <Loader2 size={32} className="floating-animation" style={{ color: 'var(--accent-blue)' }} />
            <span style={{ color: 'var(--text-muted)' }}>Analyzing your profile...</span>
          </div>
        ) : error ? (
          <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 45, 85, 0.2)' }}>
            {error}
          </div>
        ) : result ? (
          <div>
            {/* Overall Result */}
            <div style={{
              background: result.overall_eligible ? 'rgba(52, 199, 89, 0.1)' : 'rgba(255, 45, 85, 0.1)',
              color: result.overall_eligible ? '#34C759' : 'var(--accent-pink)',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1.5rem',
              border: `1px solid ${result.overall_eligible ? 'rgba(52, 199, 89, 0.2)' : 'rgba(255, 45, 85, 0.2)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              fontWeight: 600
            }}>
              {result.overall_eligible ? <CheckCircle size={22} /> : <XCircle size={22} />}
              {result.overall_eligible ? "You're eligible! 🎉" : 'You may not meet all criteria'}
            </div>

            {result.results.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
                This scholarship is open to all — no specific restrictions found.
              </p>
            ) : (
              result.results.map((r, i) => (
                <div key={i} className={`eligibility-item ${r.passed ? 'passed' : 'failed'}`}>
                  {r.passed ? <CheckCircle size={20} color="#34C759" style={{ flexShrink: 0, marginTop: 2 }} /> : <XCircle size={20} color="var(--accent-pink)" style={{ flexShrink: 0, marginTop: 2 }} />}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{r.criteria}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{r.reason}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}
