'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, Loader2, Copy, CheckCircle } from 'lucide-react';
import api from '@/api';

export default function AutoApplyModal({ scholarshipId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    const fetchPrefill = async () => {
      try {
        const { data } = await api.get(`/auto-apply/prefill/${scholarshipId}`);
        setData(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load pre-fill data.');
      } finally {
        setLoading(false);
      }
    };
    fetchPrefill();
    
    // Lock body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [scholarshipId]);

  const copyField = (key, value) => {
    navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const fieldLabels = {
    full_name: 'Full Name',
    email: 'Email Address',
    category: 'Category',
    income_level: 'Annual Income',
    education_level: 'Education Level',
    gender: 'Gender',
    state: 'State',
  };

  if (!mounted) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={18} /></button>

        <h2 className="heading-md" style={{ marginBottom: '0.25rem' }}>Auto-Apply</h2>
        {data && <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9375rem' }}>{data.scholarship_title}</p>}

        {loading ? (
          <div className="flex-center" style={{ padding: '3rem', flexDirection: 'column', gap: '1rem' }}>
            <Loader2 size={32} className="floating-animation" style={{ color: 'var(--accent-blue)' }} />
            <span style={{ color: 'var(--text-muted)' }}>Loading your profile data...</span>
          </div>
        ) : error ? (
          <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 45, 85, 0.2)', marginBottom: '1.5rem' }}>
            {error}
          </div>
        ) : data ? (
          <div className="auto-apply-body" style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '0.5rem', margin: '0 -0.5rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
              Your profile has been loaded. Copy each field to paste into the official application form.
            </p>

            {Object.entries(fieldLabels).map(([key, label]) => {
              const value = data.prefill_data?.[key] || '';
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>{label}</div>
                    <div style={{ fontSize: '0.9375rem', color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}>{value || 'Not set'}</div>
                  </div>
                  {value && (
                    <button onClick={() => copyField(key, value)} className="btn-icon" title="Copy to clipboard" style={{ flexShrink: 0 }}>
                      {copied === key ? <CheckCircle size={16} color="#34C759" /> : <Copy size={16} />}
                    </button>
                  )}
                </div>
              );
            })}

            {data.prefill_data?.required_documents && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255, 214, 10, 0.06)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 214, 10, 0.15)' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-yellow)', marginBottom: '0.25rem' }}>📄 Required Documents</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{data.prefill_data.required_documents}</div>
              </div>
            )}

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', position: 'sticky', bottom: 0, background: 'var(--bg-secondary)', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              {data.official_link && (
                <a href={data.official_link} target="_blank" rel="noopener noreferrer" className="btn btn-gradient" style={{ flex: 1 }}>
                  Apply on Official Portal <ExternalLink size={16} />
                </a>
              )}
              <button onClick={onClose} className="btn btn-secondary">Close</button>
            </div>
          </div>
        ) : null}
      </div>
      
      <style jsx>{`
        .auto-apply-body::-webkit-scrollbar {
          width: 4px;
        }
        .auto-apply-body::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .auto-apply-body::-webkit-scrollbar-thumb {
          background: var(--accent-blue);
          border-radius: 10px;
        }
      `}</style>
    </div>,
    document.body
  );
}
