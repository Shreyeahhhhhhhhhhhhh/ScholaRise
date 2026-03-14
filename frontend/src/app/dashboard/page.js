'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/api';
import { useAuth } from '@/context/AuthContext';
import { Trophy, Flame, Star, Zap, Crown, Target } from 'lucide-react';

const BADGE_DEFINITIONS = {
  first_login: { name: 'First Steps', icon: '🚀', description: 'Logged in for the first time' },
  streak_3: { name: 'On Fire (3-day)', icon: '🔥', description: '3-day login streak' },
  streak_7: { name: 'Weekly Warrior', icon: '⚡', description: '7-day login streak' },
  streak_30: { name: 'Monthly Master', icon: '🏆', description: '30-day login streak' },
  first_bookmark: { name: 'Bookworm', icon: '📚', description: 'Bookmarked first scholarship' },
  five_bookmarks: { name: 'Collector', icon: '⭐', description: 'Bookmarked 5 scholarships' },
  profile_complete: { name: 'Identity Verified', icon: '✅', description: 'Completed your profile' },
  level_5: { name: 'Rising Star', icon: '🌟', description: 'Reached Level 5' },
  level_10: { name: 'Scholar Elite', icon: '💎', description: 'Reached Level 10' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Check in first, then load stats
        await api.post('/gamification/checkin').catch(() => {});
        const [statsRes, leaderboardRes] = await Promise.all([
          api.get('/gamification/stats'),
          api.get('/gamification/leaderboard'),
        ]);
        setStats(statsRes.data);
        setLeaderboard(leaderboardRes.data);
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <ProtectedRoute>
      <div style={{ padding: '3rem 0', background: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }} className="animate-fade-in">
            <h1 className="heading-lg" style={{ marginBottom: '0.75rem' }}>
              <span className="text-gradient">Your Dashboard</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Track your progress, earn badges, and climb the leaderboard.</p>
            {user?.sats_id && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(52, 199, 89, 0.05)', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(52, 199, 89, 0.1)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tracking ID:</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#34C759', letterSpacing: '0.05em' }}>{user.sats_id}</span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="d-flex justify-content-center align-items-center" style={{ padding: '5rem', flexDirection: 'column', gap: '1rem' }}>
              <Trophy size={48} className="floating-animation" style={{ color: 'var(--accent-yellow)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Loading your stats...</span>
            </div>
          ) : stats ? (
            <div className="animate-fade-in">
              
              {/* Stats Grid */}
              <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                  <div className="stat-value text-gradient">{stats.points}</div>
                  <div className="stat-label">Points</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: 'var(--accent-yellow)' }}>
                    <Crown size={32} style={{ display: 'inline', verticalAlign: 'middle' }} /> {stats.level}
                  </div>
                  <div className="stat-label">Level</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: 'var(--accent-pink)' }}>
                    <Flame size={32} style={{ display: 'inline', verticalAlign: 'middle' }} /> {stats.streak_days}
                  </div>
                  <div className="stat-label">Day Streak</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: '#34C759' }}>{stats.badges.length}</div>
                  <div className="stat-label">Badges</div>
                </div>
              </div>

              {/* Level Progress */}
              <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Level {stats.level} Progress</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {stats.points} / {stats.next_level_points} XP
                  </span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${stats.progress_percent}%` }}></div>
                </div>
              </div>

              {/* Badges Section */}
              <div style={{ marginBottom: '3rem' }}>
                <h2 className="heading-md" style={{ marginBottom: '1.5rem' }}>
                  <Star size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem', color: 'var(--accent-yellow)' }} />
                  Badge Collection
                </h2>
                <div className="badge-grid">
                  {Object.entries(BADGE_DEFINITIONS).map(([slug, badge]) => {
                    const earned = stats.badges.includes(slug);
                    return (
                      <div key={slug} className={`badge-card ${earned ? 'earned' : 'locked'}`}>
                        <span className="badge-icon notranslate" aria-hidden="true">{badge.icon}</span>
                        <div className="badge-name">{badge.name}</div>
                        <div className="badge-desc">{badge.description}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Leaderboard */}
              <div>
                <h2 className="heading-md" style={{ marginBottom: '1.5rem' }}>
                  <Trophy size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem', color: 'var(--accent-yellow)' }} />
                  Leaderboard
                </h2>
                {leaderboard.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No entries yet — be the first!
                  </div>
                ) : (
                  <div className="glass-panel" style={{ overflow: 'hidden' }}>
                    <table className="leaderboard-table">
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Name</th>
                          <th>Level</th>
                          <th>Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaderboard.map(entry => (
                          <tr key={entry.rank}>
                            <td>
                              <span className={`rank-badge ${entry.rank <= 3 ? `rank-${entry.rank}` : ''}`}>
                                {entry.rank}
                              </span>
                            </td>
                            <td style={{ fontWeight: 500 }}>{entry.full_name}</td>
                            <td>
                              <span className="badge badge-blue">Lv. {entry.level}</span>
                            </td>
                            <td style={{ fontWeight: 600, color: 'var(--accent-yellow)' }}>{entry.points.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
              <Target size={48} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
              <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>Failed to load dashboard</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Please try refreshing the page.</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
