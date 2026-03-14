'use client';

import { useState } from 'react';
import { X, Bell, Calendar, CheckCircle2 } from 'lucide-react';
import api from '@/api';
import ReactDOM from 'react-dom';

export default function ReminderModal({ scholarship, onClose }) {
  const [reminderDate, setReminderDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const deadline = scholarship.deadline;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reminderDate) return setError('Please select a date');
    
    setLoading(true);
    setError('');
    try {
      await api.post('/reminders', {
        scholarship_id: scholarship.id,
        reminder_date: reminderDate
      });
      setSuccess(true);
      setTimeout(() => onClose(), 2000);
    } catch (err) {
      console.error('Failed to set reminder:', err);
      setError('Failed to set reminder. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const setRelativeReminder = (daysBefore) => {
    const d = new Date(deadline);
    d.setDate(d.getDate() - daysBefore);
    const dateStr = d.toISOString().split('T')[0];
    if (dateStr < today) return alert('This date has already passed');
    setReminderDate(dateStr);
  };

  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', padding: '2rem' }}>
        <button className="modal-close" onClick={onClose}><X size={20} /></button>
        
        <div className="text-center mb-4">
          <div className="btn-icon mx-auto mb-3" style={{ width: '64px', height: '64px', background: 'rgba(0, 124, 240, 0.1)', color: 'var(--accent-blue)' }}>
            <Bell size={32} />
          </div>
          <h2 className="heading-md">Set Deadline Reminder</h2>
          <p className="text-secondary" style={{ fontSize: '0.9rem' }}>{scholarship.title}</p>
        </div>

        {success ? (
          <div className="text-center py-4" style={{ color: 'var(--accent-green)' }}>
            <CheckCircle2 size={48} className="mx-auto mb-3" />
            <p style={{ fontWeight: 600 }}>Reminder Set Successfully!</p>
            <p className="text-secondary" style={{ fontSize: '0.8rem' }}>We'll notify you on {reminderDate}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="d-block mb-2" style={{ fontSize: '0.85rem', fontWeight: 500 }}>Quick Options</label>
              <div className="d-flex flex-wrap gap-2">
                <button type="button" onClick={() => setRelativeReminder(1)} className="btn btn-secondary py-1 px-3" style={{ fontSize: '0.75rem' }}>1 Day Before</button>
                <button type="button" onClick={() => setRelativeReminder(3)} className="btn btn-secondary py-1 px-3" style={{ fontSize: '0.75rem' }}>3 Days Before</button>
                <button type="button" onClick={() => setRelativeReminder(7)} className="btn btn-secondary py-1 px-3" style={{ fontSize: '0.75rem' }}>1 Week Before</button>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="reminderDate" className="d-block mb-2" style={{ fontSize: '0.85rem', fontWeight: 500 }}>Custom Date</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="date" 
                  id="reminderDate"
                  min={today}
                  max={deadline}
                  value={reminderDate}
                  onChange={(e) => setReminderDate(e.target.value)}
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
            </div>

            {error && <p className="text-danger mb-3" style={{ fontSize: '0.8rem' }}>{error}</p>}

            <button type="submit" disabled={loading} className="btn btn-gradient w-100 py-2 mt-2">
              {loading ? 'Setting...' : 'Confirm Reminder'}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
