'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/api';
import ScholarshipCard from '@/components/ScholarshipCard';
import FilterPanel from '@/components/FilterPanel';
import { Search } from 'lucide-react';

export default function Scholarships() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(false);
  
  // URL synced state
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    education_level: searchParams.get('education_level') || '',
    state: searchParams.get('state') || '',
    max_income: searchParams.get('max_income') || '',
    is_verified: searchParams.get('is_verified') === 'true',
  });

  const fetchScholarships = useCallback(async (isLoadMore = false) => {
    try {
      if (!isLoadMore) setLoading(true);
      setError('');
      
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('per_page', 10);
      params.append('search', search);
      
      if (filters.category) params.append('category', filters.category);
      if (filters.education_level) params.append('education_level', filters.education_level);
      if (filters.state) params.append('state', filters.state);
      if (filters.max_income) params.append('max_income', filters.max_income);
      if (filters.is_verified) params.append('is_verified', 'true');
      
      // Update URL silently
      const urlParams = new URLSearchParams(params);
      urlParams.delete('skip');
      urlParams.delete('limit');
      window.history.replaceState({}, '', `/scholarships?${urlParams.toString()}`);

      const { data } = await api.get(`/scholarships?${params.toString()}`);
      
      if (isLoadMore) {
        setScholarships(prev => [...prev, ...data]);
      } else {
        setScholarships(data);
      }
      
      setHasMore(data.length === 10);
    } catch (err) {
      setError('Failed to load scholarships. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [page, search, filters]);

  // Initial load and filter dependencies
  useEffect(() => {
    setPage(1); // Reset page on filter/search change before fetching
  }, [filters, search]);

  useEffect(() => {
    fetchScholarships(page > 1);
  }, [page, fetchScholarships]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchScholarships(false);
  };

  const handleApplyFilters = () => {
    setPage(1);
    fetchScholarships(false);
  };

  return (
    <div style={{ padding: '3rem 0', background: 'var(--bg-primary)' }}>
      <div className="container">
        
        {/* Header & Search */}
        <div style={{ marginBottom: '3rem', textAlign: 'center' }} className="animate-fade-in">
          <h1 className="heading-lg" style={{ marginBottom: '1rem' }}>Browse <span className="text-gradient">Scholarships</span></h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Discover funding opportunities matched to your profile.</p>
          
          <form onSubmit={handleSearchSubmit} style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', gap: '0.5rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={20} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input-field" 
                style={{ paddingLeft: '3rem', borderRadius: 'var(--radius-full)' }} 
                placeholder="Search by keywords, provider, or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-gradient">Search</button>
          </form>
        </div>

        {/* Main Content Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="grid-responsive">
          <style dangerouslySetInnerHTML={{__html: `
            @media (min-width: 1024px) {
              .grid-responsive { grid-template-columns: 320px 1fr !important; }
            }
          `}} />
          
          <aside className="animate-fade-in">
            <FilterPanel filters={filters} setFilters={setFilters} onApply={handleApplyFilters} />
          </aside>
          
          <section>
            {error && (
              <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(255, 45, 85, 0.2)' }}>
                {error}
              </div>
            )}
            
            <div style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
              {loading && page === 1 ? 'Searching...' : `Showing ${scholarships.length} results`}
            </div>

            {loading && page === 1 ? (
              <div className="grid-cols-1" style={{ gap: '1.5rem' }}>
                <div className="card skeleton" style={{ height: '220px' }}></div>
                <div className="card skeleton" style={{ height: '220px' }}></div>
                <div className="card skeleton" style={{ height: '220px' }}></div>
              </div>
            ) : scholarships.length > 0 ? (
              <div className="grid-cols-1" style={{ gap: '1.5rem' }}>
                {scholarships.map(scholarship => (
                  <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
                ))}
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <Search size={48} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
                <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>No matches found</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters or search terms.</p>
                <button onClick={() => { setSearch(''); setFilters({ category: '', education_level: '', state: '', max_income: '', is_verified: false }); setPage(1); }} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
                  Clear Filters
                </button>
              </div>
            )}
            
            {hasMore && !loading && (
              <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                <button onClick={() => setPage(p => p + 1)} className="btn btn-secondary">
                  Load More Results
                </button>
              </div>
            )}
            
            {loading && page > 1 && (
              <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--text-muted)' }}>
                Loading more...
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
