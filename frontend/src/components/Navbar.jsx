'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Globe, Bell, Brain, Trophy, Search, BookMarked, User as UserIcon, LogOut, GraduationCap, ShieldAlert } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { useState, useEffect, useRef } from 'react';
import ThemeToggle from '@/components/ThemeToggle';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const notificationRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'bn', label: 'বাংলা' },
    { code: 'mr', label: 'मराठी' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'gu', label: 'ગુજરાતી' },
  ];

  // Sync select value with cookie on mount
  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
    if (match && match[1]) {
      const select = document.querySelector('.language-select');
      if (select) select.value = match[1];
    }
  }, []);

  const handleLanguageChange = (e) => {
    const langCode = e.target.value;
    
    // Standardize cookie set for all languages including English
    // Google Translate respects /en/en or /auto/en for English
    const cookieValue = `/en/${langCode}`;
    document.cookie = `googtrans=${cookieValue}; path=/;`;
    document.cookie = `googtrans=${cookieValue}; path=/; domain=localhost;`;
    
    // Hard reload is the most reliable way to reset/change Google Translate 
    // when the default UI is suppressed.
    window.location.reload();
  };

  return (
    <>
      <nav className={`navbar sticky-top ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="container d-flex align-items-center justify-content-between" style={{ padding: scrolled ? '0.6rem 1.5rem' : '1.25rem 1.5rem', transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <Link href="/" className="d-flex align-items-center text-decoration-none" style={{ gap: '0.75rem' }}>
          <div style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))', borderRadius: '12px', padding: '0.5rem', display: 'flex' }}>
            <GraduationCap size={28} color="white" />
          </div>
          <span className="heading-md" style={{ letterSpacing: '0.5px', marginLeft: '0.25rem' }}>
            Schola<span className="text-gradient">Rise</span>
          </span>
        </Link>
        
        <div className="d-flex align-items-center" style={{ gap: '1.5rem' }}>
          {/* Custom Language Switcher */}
          <div className="d-flex align-items-center" style={{ gap: '0.4rem', background: 'var(--icon-bg)', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
            <Globe size={16} color="var(--text-secondary)" />
            <select 
              onChange={handleLanguageChange} 
              className="language-select"
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer', fontSize: '0.875rem' }} 
              aria-label="Select Language"
            >
              {languages.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.label}</option>
              ))}
            </select>
          </div>

          <Link href="/scholarships" className="nav-link d-flex align-items-center" style={{ gap: '0.5rem' }}>
            <Search size={18} /> Browse
          </Link>
          
          {user ? (
            <>
              {/* Notifications Bell */}
              <div className="d-flex align-items-center" style={{ position: 'relative' }} ref={notificationRef}>
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="nav-link d-flex align-items-center" 
                  style={{ gap: '0.5rem', position: 'relative', padding: '0.5rem' }}
                  aria-label="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                  )}
                </button>

                {showNotifications && (
                  <div className="notification-dropdown glass-panel">
                    <div className="d-flex align-items-center justify-content-between" style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                      <span style={{ fontWeight: 600 }}>Notifications</span>
                      <button 
                        onClick={markAllAsRead}
                        style={{ fontSize: '0.75rem', color: 'var(--accent-blue)' }}
                      >
                        Mark all as read
                      </button>
                    </div>
                    <div className="notification-list">
                      {notifications.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            className={`notification-item ${!n.is_read ? 'unread' : ''}`}
                            onClick={() => {
                              if (!n.is_read) markAsRead(n.id);
                              if (n.link) window.location.href = n.link;
                            }}
                          >
                            <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{n.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                              {n.message}
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                              {new Date(n.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link href="/recommendations" className="nav-link d-flex align-items-center" style={{ gap: '0.5rem' }}>
                <Brain size={18} /> AI Match
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className="nav-link d-flex align-items-center" style={{ gap: '0.5rem', color: 'var(--accent-yellow)' }}>
                  <ShieldAlert size={18} /> Admin
                </Link>
              )}
              <Link href="/dashboard" className="nav-link d-flex align-items-center" style={{ gap: '0.5rem' }}>
                <Trophy size={18} /> Dashboard
              </Link>
              <Link href="/bookmarks" className="nav-link d-flex align-items-center" style={{ gap: '0.5rem' }}>
                <BookMarked size={18} /> Saved
              </Link>
              <div className="d-flex align-items-center" style={{ gap: '1rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
                <ThemeToggle />
                <Link href="/profile" className="d-flex align-items-center text-decoration-none" style={{ gap: '0.5rem', color: 'var(--text-primary)' }}>
                  <div className="btn-icon d-flex align-items-center justify-content-center" style={{ padding: '0.4rem' }}>
                    <UserIcon size={20} />
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{user.full_name?.split(' ')[0]}</span>
                </Link>
                <button onClick={logout} className="nav-link d-flex align-items-center" style={{ padding: 0 }} aria-label="Logout">
                  <LogOut size={18} color="var(--accent-pink)" />
                </button>
              </div>
            </>
          ) : (
            <div className="d-flex align-items-center" style={{ gap: '1rem', marginLeft: '1rem' }}>
              <Link href="/login" className="nav-link">Log In</Link>
              <Link href="/register" className="btn btn-gradient">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
    </>
  );
}
