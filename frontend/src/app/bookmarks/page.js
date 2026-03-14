'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScholarshipCard from '@/components/ScholarshipCard';
import api from '@/api';
import { BookMarked, Search } from 'lucide-react';
import Link from 'next/link';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const { data } = await api.get('/bookmarks');
        setBookmarks(data);
      } catch (err) {
        setError('Failed to load your saved scholarships.');
      } finally {
        setLoading(false);
      }
    };
    fetchBookmarks();
  }, []);

  const handleBookmarkRemove = (id) => {
    setBookmarks(prev => prev.filter(b => b.scholarship_id !== id));
  };

  return (
    <ProtectedRoute>
      <div style={{ padding: '4rem 0', background: 'var(--bg-primary)' }}>
        <div className="container">
          
          <div className="flex-center" style={{ gap: '1rem', marginBottom: '3rem', justifyContent: 'flex-start' }} className="animate-fade-in">
            <div style={{ background: 'rgba(255, 45, 85, 0.1)', padding: '1rem', borderRadius: '50%' }}>
              <BookMarked size={32} color="var(--accent-pink)" />
            </div>
            <div>
              <h1 className="heading-lg">Saved Scholarships</h1>
              <p style={{ color: 'var(--text-secondary)' }}>Keep track of your opportunities and deadlines.</p>
            </div>
          </div>

          {error && (
            <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(255, 45, 85, 0.2)' }}>
              {error}
            </div>
          )}

          {loading ? (
             <div className="grid-cols-3" style={{ gap: '1.5rem' }}>
               <div className="card skeleton" style={{ height: '220px' }}></div>
               <div className="card skeleton" style={{ height: '220px' }}></div>
               <div className="card skeleton" style={{ height: '220px' }}></div>
             </div>
          ) : bookmarks.length > 0 ? (
            <div className="grid-cols-3" style={{ gap: '1.5rem' }}>
              {bookmarks.map((b) => (
                <ScholarshipCard 
                  key={b.id} 
                  scholarship={{ ...b.scholarship, is_bookmarked: true }} 
                  isBookmarkedInitial={true}
                  onBookmarkRemove={handleBookmarkRemove}
                />
              ))}
            </div>
          ) : (
            <div className="glass-panel text-center" style={{ padding: '6rem 2rem', maxWidth: '600px', margin: '0 auto' }}>
              <Search size={48} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
              <h3 className="heading-md" style={{ marginBottom: '1rem' }}>No saved scholarships yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Browse our directory and bookmark opportunities that match your profile.
              </p>
              <Link href="/scholarships" className="btn btn-gradient">
                Browse Scholarships
              </Link>
            </div>
          )}

        </div>
      </div>
    </ProtectedRoute>
  );
}
