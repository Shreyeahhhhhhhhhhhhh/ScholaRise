'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScholarshipCard from '@/components/ScholarshipCard';
import api from '@/api';
import { Brain, Sparkles, Loader2 } from 'lucide-react';

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const { data } = await api.get('/recommendations');
        setRecommendations(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load recommendations. Please complete your profile for better matches.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, []);

  return (
    <ProtectedRoute>
      <div style={{ padding: '3rem 0', background: 'var(--bg-primary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }} className="animate-fade-in">
            <div className="badge badge-pink" style={{ marginBottom: '1rem' }}>
              <Sparkles size={14} style={{ marginRight: 4 }} /> AI-Powered
            </div>
            <h1 className="heading-lg" style={{ marginBottom: '0.75rem' }}>
              Your <span className="text-gradient">Perfect Matches</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '550px', margin: '0 auto' }}>
              Scholarships scored against your profile — category, education, state, income, and more.
            </p>
          </div>

          {error && (
            <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(255, 45, 85, 0.2)', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="d-flex justify-content-center align-items-center" style={{ padding: '5rem', flexDirection: 'column', gap: '1rem' }}>
              <Brain size={48} className="floating-animation" style={{ color: 'var(--accent-blue)' }} />
              <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Analyzing your profile...</span>
            </div>
          ) : recommendations.length > 0 ? (
            <div className="grid-cols-1" style={{ gap: '1.5rem', maxWidth: '900px', margin: '0 auto' }}>
              {recommendations.map((rec, index) => (
                <div key={rec.scholarship.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
                  <ScholarshipCard
                    scholarship={rec.scholarship}
                    matchScore={rec.match_score}
                    matchReasons={rec.match_reasons}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
              <Brain size={48} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
              <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>No recommendations yet</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Complete your profile to get personalized scholarship matches.</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
