'use client';

import Link from 'next/link';
import { IndianRupee, MapPin, Calendar, Clock, Bookmark, BookmarkCheck, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConfetti } from '@/context/ConfettiContext';
import api from '@/api';
import { useState, useEffect } from 'react';
import EligibilityModal from './EligibilityModal';
import AutoApplyModal from './AutoApplyModal';
import ReminderModal from './ReminderModal';

function MatchScoreRing({ score }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#34C759' : score >= 60 ? '#0A84FF' : score >= 40 ? '#FFD60A' : '#FF2D55';

  return (
    <div className="match-score-ring" title={`${score}% match`}>
      <svg viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
        <circle cx="22" cy="22" r={radius} fill="none" stroke={color} strokeWidth="3" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <span className="score-text">{score}%</span>
    </div>
  );
}

export default function ScholarshipCard({ scholarship, isBookmarkedInitial = false, onBookmarkRemove = null, matchScore = null, matchReasons = null }) {
  const { user } = useAuth();
  const { triggerConfetti } = useConfetti();
  const [isBookmarked, setIsBookmarked] = useState(isBookmarkedInitial || !!scholarship.is_bookmarked);
  const [isLiking, setIsLiking] = useState(false);
  const [showEligibility, setShowEligibility] = useState(false);
  const [showAutoApply, setShowAutoApply] = useState(false);
  const [showReminder, setShowReminder] = useState(false);

  useEffect(() => {
    setIsBookmarked(isBookmarkedInitial || !!scholarship.is_bookmarked);
  }, [scholarship.is_bookmarked, isBookmarkedInitial]);

  const toggleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return alert('Please login to bookmark scholarships');
    
    setIsLiking(true);
    try {
      if (isBookmarked) {
        await api.delete(`/bookmarks/${scholarship.id}`);
        setIsBookmarked(false);
        if (onBookmarkRemove) onBookmarkRemove(scholarship.id);
      } else {
        await api.post(`/bookmarks`, { scholarship_id: scholarship.id });
        setIsBookmarked(true);
        triggerConfetti();
      }
    } catch (error) {
      console.error('Failed to toggle bookmark', error);
    } finally {
      setIsLiking(false);
    }
  };

  const today = new Date();
  const deadlineDate = new Date(scholarship.deadline);
  const daysDiff = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
  let deadlineColor = "var(--text-secondary)";
  
  if (daysDiff < 0) {
    deadlineColor = "var(--text-muted)";
  } else if (daysDiff <= 7) {
    deadlineColor = "var(--accent-pink)";
  }

  return (
    <>
      <div className="card" style={{ position: 'relative' }}>
        
        <div className="card-header-flex">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="d-flex align-items-center" style={{ gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'nowrap' }}>
              <h3 className="heading-sm" style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 700, letterSpacing: '-0.01em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>
                {scholarship.title}
              </h3>
              {scholarship.is_verified && (
                <ShieldCheck size={18} color="var(--accent-blue)" style={{ flexShrink: 0 }} title="Verified Scholarship" />
              )}
            </div>
            
            <div className="d-flex align-items-center" style={{ gap: '0.75rem', flexWrap: 'wrap' }}>
              <p style={{ color: 'var(--accent-blue)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{scholarship.provider}</p>
              {scholarship.is_verified && (
                <span style={{ fontSize: '0.65rem', color: '#fff', fontWeight: 700, background: 'var(--accent-blue)', padding: '0.15rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                   Verified
                </span>
              )}
            </div>
          </div>
          
          <div className="d-flex align-items-center" style={{ gap: '0.5rem', flexShrink: 0 }}>
            {matchScore !== null && <MatchScoreRing score={matchScore} />}
            
            {user && (
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowReminder(true); }}
                className="btn-icon"
                title="Set Reminder"
                style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--icon-bg)', color: 'var(--accent-blue)', border: '1px solid var(--border-color)', transition: 'all 0.3s ease' }}
              >
                <Clock size={20} />
              </button>
            )}

            <button 
              onClick={toggleBookmark}
              disabled={isLiking}
              className="btn-icon"
              style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isBookmarked ? 'rgba(255, 45, 85, 0.1)' : 'var(--icon-bg)', color: isBookmarked ? 'var(--accent-pink)' : 'var(--text-secondary)', border: `1px solid ${isBookmarked ? 'rgba(255, 45, 85, 0.2)' : 'var(--border-color)'}`, transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {isBookmarked ? <BookmarkCheck size={20} fill="currentColor" /> : <Bookmark size={20} />}
            </button>
          </div>
        </div>
        
        <div className="d-flex align-items-center flex-wrap" style={{ gap: '0.5rem', marginBottom: '1.5rem' }}>
          <span className="badge badge-blue">{scholarship.eligibility_category || scholarship.category}</span>
          <span className="badge badge-gray">{scholarship.education_level}</span>
          {daysDiff <= 7 && daysDiff >= 0 ? (
             <span className="badge badge-pink" style={{ animation: 'pulse 2s infinite' }}>🔥 Closing Soon: {daysDiff} Days</span>
          ) : daysDiff <= 15 && daysDiff > 7 ? (
             <span className="badge badge-yellow">⏳ Ending in {daysDiff} Days</span>
          ) : daysDiff < 0 ? (
             <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>Expired</span>
          ) : null}
        </div>
        
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
          <div className="d-flex justify-content-between flex-wrap" style={{ gap: '1.5rem' }}>
            <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
              <div style={{ background: 'rgba(255, 214, 10, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>
                <IndianRupee size={18} color="var(--accent-yellow)" />
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Value</div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>₹{scholarship.amount?.toLocaleString() || 'Variable'}</div>
              </div>
            </div>

            <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
              <div style={{ background: 'rgba(0, 124, 240, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>
                <MapPin size={18} color="var(--accent-blue)" />
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Region</div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem' }}>{scholarship.state || 'Pan India'}</div>
              </div>
            </div>

            <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
              <div style={{ background: 'rgba(255, 45, 85, 0.05)', padding: '0.5rem', borderRadius: '8px' }}>
                <Calendar size={18} color={deadlineColor} />
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Deadline</div>
                <div style={{ fontWeight: 600, color: deadlineColor, fontSize: '1rem' }}>{deadlineDate.toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {user && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <button 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowEligibility(true); }}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
            >
              <ShieldCheck size={14} /> Check Eligibility
            </button>
            <button 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowAutoApply(true); }}
              className="btn btn-gradient"
              style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
            >
              <Zap size={14} /> Auto-Apply
            </button>
          </div>
        )}
      </div>

      {showEligibility && <EligibilityModal scholarshipId={scholarship.id} onClose={() => setShowEligibility(false)} />}
      {showAutoApply && <AutoApplyModal scholarshipId={scholarship.id} onClose={() => setShowAutoApply(false)} />}
      {showReminder && <ReminderModal scholarship={scholarship} onClose={() => setShowReminder(false)} />}
    </>
  );
}
