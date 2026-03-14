'use client';

import { useTheme } from '@/context/ThemeContext';
import { SunMedium, MoonStar } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button 
      onClick={toggleTheme} 
      className="btn-icon" 
      aria-label="Toggle Theme"
      title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
      style={{
        background: 'var(--icon-bg)',
        border: '1px solid var(--border-color)',
        color: 'var(--text-secondary)'
      }}
    >
      {theme === 'dark' ? <SunMedium size={18} /> : <MoonStar size={18} />}
    </button>
  );
}
