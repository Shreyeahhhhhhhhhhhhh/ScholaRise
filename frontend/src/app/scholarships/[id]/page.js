'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/api';
import { ArrowLeft, Bookmark, BookmarkCheck, Calendar, Clock, DollarSign, ExternalLink, MapPin, Search, CheckCircle } from 'lucide-react';
import Confetti from 'react-confetti';

export default function ScholarshipDetail() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [scholarship, setScholarship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLiking, setIsLiking] = useState(false);
  const [bookmarkSuccess, setBookmarkSuccess] = useState(false);

  useEffect(() => {
    if (bookmarkSuccess) {
      const timer = setTimeout(() => setBookmarkSuccess(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [bookmarkSuccess]);

  useEffect(() => {
    const fetchScholarship = async () => {
      try {
        const { data } = await api.get(`/scholarships/${params.id}`);
        setScholarship(data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Scholarship not found.');
        } else {
          setError('Failed to load scholarship details.');
        }
      } finally {
        setLoading(false);
      }
    };
    
    if (params.id) fetchScholarship();
  }, [params.id]);

  const toggleBookmark = async () => {
    if (!user) {
      alert('Please login to bookmark scholarships');
      return router.push('/login');
    }
    
    setIsLiking(true);
    try {
      if (scholarship.is_bookmarked) {
        await api.delete(`/bookmarks/${scholarship.id}`);
        setScholarship(s => ({ ...s, is_bookmarked: false }));
      } else {
        await api.post(`/bookmarks`, { scholarship_id: scholarship.id });
        setScholarship(s => ({ ...s, is_bookmarked: true }));
        setBookmarkSuccess(true);
      }
    } catch (error) {
      console.error('Failed to toggle bookmark', error);
      alert('Failed to update bookmark. Please try again.');
    } finally {
      setIsLiking(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div className="skeleton" style={{ height: '400px' }}></div>
      </div>
    );
  }

  if (error || !scholarship) {
    return (
      <div className="container flex-center" style={{ padding: '6rem 0', minHeight: '60vh', flexDirection: 'column' }}>
        <Search size={48} color="var(--text-muted)" style={{ marginBottom: '1.5rem', opacity: 0.5 }} />
        <h3 className="heading-md" style={{ marginBottom: '1rem' }}>{error || 'Not Found'}</h3>
        <Link href="/scholarships" className="btn btn-secondary">
          &larr; Back to Browse
        </Link>
      </div>
    );
  }

  // Calculate deadline status
  const today = new Date();
  const deadlineDate = new Date(scholarship.deadline);
  const daysDiff = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
  let deadlineStatus = "Active";
  let ObjectDeadlineColor = "var(--text-secondary)";
  
  if (daysDiff < 0) {
    deadlineStatus = "Expired";
    ObjectDeadlineColor = "var(--text-muted)";
  } else if (daysDiff <= 7) {
    deadlineStatus = `🔥 Expiring in ${daysDiff} days`;
    ObjectDeadlineColor = "var(--accent-pink)";
  } else if (daysDiff <= 15) {
    deadlineStatus = `⏳ End in ${daysDiff} days`;
    ObjectDeadlineColor = "var(--accent-yellow)";
  }

  return (
    <div style={{ padding: '3rem 0', background: 'var(--bg-primary)' }} className="animate-fade-in">
      <div className="container" style={{ maxWidth: '800px' }}>
        
        <Link href="/scholarships" style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '0.9375rem' }}>
          <ArrowLeft size={16} /> Back to Search Results
        </Link>
        
        {bookmarkSuccess && (
          <div style={{ background: 'rgba(52, 199, 89, 0.1)', color: '#34C759', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(52, 199, 89, 0.2)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="animate-fade-in">
            <CheckCircle size={20} />
            Scholarship saved! You'll receive a notification when the deadline approaches.
          </div>
        )}
        {bookmarkSuccess && <Confetti recycle={false} numberOfPieces={300} gravity={0.15} />}
        
        <div className="glass-panel" style={{ padding: '3rem', position: 'relative', overflow: 'hidden' }}>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <span className="badge badge-blue">{scholarship.eligibility_category || scholarship.category}</span>
            <span className="badge badge-gray">{scholarship.education_level}</span>
            {scholarship.is_verified && (
              <span className="badge badge-verified" style={{ background: 'rgba(0, 124, 240, 0.1)', color: 'var(--accent-blue)', border: '1px solid rgba(0, 124, 240, 0.2)' }}>
                <ShieldCheck size={12} style={{ marginRight: '0.4rem' }} /> Verified
              </span>
            )}
            {daysDiff <= 7 && daysDiff >= 0 && (
              <span className="badge badge-pink animate-pulse">Urgent</span>
            )}
          </div>
          
          <div className="flex-between" style={{ alignItems: 'flex-start', gap: '2rem', marginBottom: '1rem' }}>
            <h1 className="heading-lg" style={{ color: 'var(--text-primary)' }}>{scholarship.title}</h1>
            <button 
              onClick={toggleBookmark}
              disabled={isLiking}
              style={{ padding: '0.75rem', borderRadius: '50%', background: scholarship.is_bookmarked ? 'rgba(255, 45, 85, 0.1)' : 'rgba(255, 255, 255, 0.05)', color: scholarship.is_bookmarked ? 'var(--accent-pink)' : 'var(--text-secondary)', transition: 'all 0.2s', flexShrink: 0, border: '1px solid', borderColor: scholarship.is_bookmarked ? 'rgba(255, 45, 85, 0.2)' : 'var(--border-color)', cursor: isLiking ? 'wait' : 'pointer' }}
              aria-label={scholarship.is_bookmarked ? "Remove Bookmark" : "Add Bookmark"}
            >
              {scholarship.is_bookmarked ? <BookmarkCheck size={24} fill="currentColor" /> : <Bookmark size={24} />}
            </button>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '2rem' }}>
            Provided by: <strong style={{ color: 'var(--text-primary)' }}>{scholarship.provider}</strong>
          </p>
          
          {/* Key Details Grid */}
          <div className="grid-cols-2" style={{ gap: '1rem', marginBottom: '3rem' }}>
            <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <DollarSign size={16} /> Benefit Value
              </div>
              <div className="heading-sm" style={{ color: 'var(--accent-yellow)' }}>
                {scholarship.eligibility_income_limit ? `₹${scholarship.eligibility_income_limit.toLocaleString()}` : (scholarship.amount_value ? `₹${scholarship.amount_value.toLocaleString()}` : 'Variable')}
              </div>
            </div>
            
            <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={16} /> Location
              </div>
              <div className="heading-sm" style={{ color: 'var(--text-primary)' }}>
                {scholarship.state || 'Pan India'}
              </div>
            </div>
            
            <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {daysDiff > 0 && daysDiff <= 7 ? <Clock size={16} /> : <Calendar size={16} />} Deadline
              </div>
              <div className="heading-sm" style={{ color: ObjectDeadlineColor }}>
                {deadlineDate.toLocaleDateString()}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{deadlineStatus}</div>
            </div>
            
            <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <DollarSign size={16} /> Max Family Income
              </div>
              <div className="heading-sm" style={{ color: 'var(--text-primary)' }}>
                {scholarship.eligibility_income_limit ? `₹${scholarship.eligibility_income_limit.toLocaleString()}/yr` : (scholarship.max_income_limit ? `₹${scholarship.max_income_limit.toLocaleString()}/yr` : 'No Limit')}
              </div>
            </div>
          </div>
          
          {/* Description */}
          <div style={{ marginBottom: '3rem' }}>
            <h3 className="heading-md" style={{ marginBottom: '1rem' }}>Description & Eligibility</h3>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
              {scholarship.description}
            </div>
          </div>
          
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            {scholarship.official_link ? (
              <a href={scholarship.official_link} target="_blank" rel="noopener noreferrer" className="btn btn-gradient" style={{ padding: '1rem 3rem', fontSize: '1.125rem' }}>
                Apply Now <ExternalLink size={20} />
              </a>
            ) : (
              <button disabled className="btn btn-secondary" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                Application Link Unavailable
              </button>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}
