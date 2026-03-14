'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/api';
import { Plus, Edit2, Trash2, ShieldAlert, Award } from 'lucide-react';

export default function AdminDashboard() {
  const [scholarships, setScholarships] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [activeTab, setActiveTab] = useState('scholarships'); // 'scholarships' or 'users'
  const [userSearch, setUserSearch] = useState('');

  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: '', provider: '', description: '', amount_value: '',
    category: 'Merit', education_level: 'Undergraduate',
    state: '', max_income_limit: '', deadline: '', link: ''
  });

  useEffect(() => {
    fetchScholarships();
    fetchAnalytics();
    fetchUsers();
  }, []);

  const fetchUsers = async (searchTerm = '') => {
    setLoadingUsers(true);
    try {
      const { data } = await api.get(`/admin/users?search=${searchTerm}`);
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoadingUsers(false);
    }
  };


  const fetchAnalytics = async () => {
    try {
      const { data } = await api.get('/analytics/summary');
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    }
  };

  const fetchScholarships = async () => {
    try {
      const { data } = await api.get('/scholarships?limit=50');
      setScholarships(data);
    } catch (err) {
      setError('Failed to load scholarships data.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (scholarship = null) => {
    if (scholarship) {
      setFormData({
        ...scholarship,
        amount_value: scholarship.amount_value || '',
        state: scholarship.state || '',
        max_income_limit: scholarship.max_income_limit || '',
        link: scholarship.link || '',
        deadline: new Date(scholarship.deadline).toISOString().split('T')[0]
      });
      setIsEditing(true);
    } else {
      setFormData({
        title: '', provider: '', description: '', amount_value: '',
        category: 'Merit', education_level: 'Undergraduate',
        state: '', max_income_limit: '', deadline: '', link: ''
      });
      setIsEditing(false);
    }
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!payload.amount_value) payload.amount_value = null;
      if (!payload.max_income_limit) payload.max_income_limit = null;
      if (!payload.state) payload.state = null;
      if (!payload.link) payload.link = null;

      if (isEditing) {
        await api.put(`/admin/scholarships/${formData.id}`, payload);
      } else {
        await api.post('/admin/scholarships', payload);
      }
      setShowModal(false);
      fetchScholarships();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save scholarship');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this scholarship?')) {
      try {
        await api.delete(`/admin/scholarships/${id}`);
        fetchScholarships();
      } catch (err) {
        alert('Failed to delete scholarship');
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.detail || 'Failed to delete user');
      }
    }
  };


  return (
    <ProtectedRoute reqAdmin={true}>
      <div style={{ padding: '4rem 0', background: 'var(--bg-primary)' }}>
        <div className="container">
          
          <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: '3rem', padding: '1.5rem 2rem', background: 'rgba(10, 132, 255, 0.05)', border: '1px solid rgba(10, 132, 255, 0.2)', borderRadius: 'var(--radius-md)', backdropFilter: 'blur(10px)' }}>
            <div className="d-flex align-items-center animate-fade-in" style={{ gap: '1.5rem' }}>
              <div style={{ background: 'linear-gradient(135deg, rgba(10,132,255,0.2), rgba(0,223,216,0.2))', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(10,132,255,0.4)', boxShadow: '0 0 20px rgba(10,132,255,0.2)' }}>
                <ShieldAlert size={32} color="var(--accent-blue)" />
              </div>
              <div>
                <h1 className="heading-lg" style={{ letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: '1.75rem', color: 'var(--text-primary)' }}>Authority Dashboard</h1>
                <p style={{ color: 'var(--accent-blue)', fontWeight: 500, letterSpacing: '0.02em', fontSize: '0.875rem', marginTop: '0.25rem' }}>SYSTEM COMMAND CENTER &bull; SECURE ACCESS</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => setActiveTab('scholarships')} 
                className={`btn ${activeTab === 'scholarships' ? 'btn-primary' : 'btn-secondary'}`}
              >
                Manage Scholarships
              </button>
              <button 
                onClick={() => setActiveTab('users')} 
                className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
              >
                Manage Users
              </button>
              {activeTab === 'scholarships' && (
                <button onClick={() => handleOpenModal()} className="btn btn-gradient" style={{ boxShadow: '0 0 20px rgba(10, 132, 255, 0.4)' }}>
                  <Plus size={18} /> Add Scholarship Data
                </button>
              )}
            </div>
          </div>


          {error && (
            <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '2rem', border: '1px solid rgba(255, 45, 85, 0.3)', textAlign: 'center', fontWeight: 600 }}>
              ERROR: {error}
            </div>
          )}

          {analytics && (
            <div className="animate-fade-in" style={{ marginBottom: '3rem' }}>
              <h2 className="heading-md" style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>System Telemetry</h2>
              
              <div className="grid-cols-4" style={{ gap: '1.5rem' }}>
                <div className="card" style={{ border: '1px solid rgba(10,132,255,0.2)' }}>
                  <div className="stat-value" style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>{analytics.total_users}</div>
                  <div className="stat-label" style={{ color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Users</div>
                </div>
                <div className="card" style={{ border: '1px solid rgba(0,223,216,0.2)', boxShadow: 'inset 0 0 20px rgba(0,223,216,0.05)' }}>
                  <div className="stat-value text-gradient" style={{ fontSize: '2.5rem' }}>{analytics.daily_active_users}</div>
                  <div className="stat-label" style={{ color: 'var(--gradient-mid)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Today</div>
                </div>
                <div className="card" style={{ border: '1px solid rgba(255,214,10,0.2)' }}>
                  <div className="stat-value" style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>{analytics.total_scholarships}</div>
                  <div className="stat-label" style={{ color: 'var(--accent-yellow)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Database Records</div>
                </div>
                <div className="card" style={{ border: '1px solid rgba(255,45,85,0.2)' }}>
                  <div className="stat-value" style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>{analytics.total_bookmarks}</div>
                  <div className="stat-label" style={{ color: 'var(--accent-pink)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Saved Items</div>
                </div>
              </div>

              {analytics.popular_scholarships && analytics.popular_scholarships.length > 0 && (
                <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
                  <h3 className="heading-sm" style={{ marginBottom: '1.5rem' }}>Popular Scholarships (Bookmarks)</h3>
                  <div className="bar-chart">
                    {analytics.popular_scholarships.map((item, idx) => {
                      const maxCount = Math.max(...analytics.popular_scholarships.map(s => s.bookmark_count));
                      const heightPercent = maxCount > 0 ? (item.bookmark_count / maxCount) * 100 : 0;
                      return (
                        <div key={idx} className="bar-chart-item">
                          <div className="bar-chart-value">{item.bookmark_count}</div>
                          <div className="bar-chart-bar" style={{ height: `${heightPercent}%` }}></div>
                          <div className="bar-chart-label" title={item.title}>{item.title}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <h2 className="heading-md" style={{ color: 'var(--text-primary)' }}>
              {activeTab === 'scholarships' ? 'Scholarship Database' : 'User Database'}
            </h2>
            {activeTab === 'users' && (
              <div style={{ display: 'flex', gap: '0.5rem', width: '300px' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Search SATS ID, Email, Name..." 
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchUsers(userSearch)}
                  style={{ padding: '0.5rem 1rem' }}
                />
                <button className="btn btn-secondary" onClick={() => fetchUsers(userSearch)}>Search</button>
              </div>
            )}
          </div>

          {activeTab === 'scholarships' ? (
            <div className="card" style={{ overflow: 'x-auto', padding: '0', border: '1px solid rgba(10,132,255,0.2)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(10,132,255,0.05)', borderBottom: '1px solid rgba(10,132,255,0.2)' }}>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Record Title</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Organization</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Category</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Expiry</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent-blue)' }}>ACCESSING DATABASE...</td></tr>
                  ) : scholarships.length === 0 ? (
                    <tr><td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}><Award size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} /> DATABASE EMPTY</td></tr>
                  ) : (
                    scholarships.map((s) => (
                      <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }} className="table-row-hover">
                        <td style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-primary)' }}>{s.title}</td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{s.provider}</td>
                        <td style={{ padding: '1rem' }}><span className="badge badge-blue" style={{ background: 'rgba(10,132,255,0.1)', border: '1px solid rgba(10,132,255,0.3)' }}>{s.category}</span></td>
                        <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{new Date(s.deadline).toLocaleDateString()}</td>
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          <div className="d-flex align-items-center justify-content-end" style={{ gap: '0.5rem' }}>
                            <button onClick={() => handleOpenModal(s)} className="btn-icon" style={{ background: 'rgba(0, 223, 216, 0.1)', color: 'var(--gradient-mid)', border: '1px solid rgba(0, 223, 216, 0.2)' }}><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete(s.id)} className="btn-icon" style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', border: '1px solid rgba(255, 45, 85, 0.2)' }}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ overflow: 'x-auto', padding: '0', border: '1px solid rgba(0,223,216,0.2)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(0,223,216,0.05)', borderBottom: '1px solid rgba(0,223,216,0.2)' }}>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--gradient-mid)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>User / Email</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--gradient-mid)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>SATS ID</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--gradient-mid)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Role</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--gradient-mid)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>State / Region</th>
                    <th style={{ padding: '1.25rem 1rem', color: 'var(--gradient-mid)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem', textAlign: 'right' }}>Management</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingUsers ? (
                    <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--gradient-mid)' }}>RETRIVING USER DATA...</td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>NO REGISTERED USERS</td></tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.full_name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <code style={{ background: 'rgba(0,112,243,0.1)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--accent-blue)' }}>
                            {u.sats_id || 'PENDING'}
                          </code>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span className={`badge ${u.role === 'admin' ? 'badge-pink' : 'badge-gray'}`} style={{ fontSize: '0.65rem' }}>{u.role}</span>
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{u.state || 'N/A'}</td>
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          {u.role !== 'admin' && (
                            <button onClick={() => handleDeleteUser(u.id)} className="btn-icon" style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-pink)', border: '1px solid rgba(255, 45, 85, 0.2)' }}><Trash2 size={16} /></button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }} onClick={() => setShowModal(false)}></div>
          
          <div className="glass-panel animate-fade-in" style={{ position: 'relative', width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-secondary)', border: '1px solid rgba(255,255,255,0.1)' }}>
            
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'var(--bg-secondary)', zIndex: 10 }}>
              <h2 className="heading-md">{isEditing ? 'Edit Scholarship' : 'Add New Scholarship'}</h2>
              <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-muted)', fontSize: '1.5rem', lineHeight: 1 }}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
              <div className="grid-cols-2" style={{ gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Title <span style={{color:'var(--accent-pink)'}}>*</span></label>
                  <input type="text" name="title" className="input-field" value={formData.title} onChange={handleChange} required />
                </div>
                <div className="input-group">
                  <label className="input-label">Provider <span style={{color:'var(--accent-pink)'}}>*</span></label>
                  <input type="text" name="provider" className="input-field" value={formData.provider} onChange={handleChange} required />
                </div>
              </div>
              
              <div className="input-group" style={{ marginBottom: '1.5rem' }}>
                <label className="input-label">Description <span style={{color:'var(--accent-pink)'}}>*</span></label>
                <textarea name="description" className="input-field" rows="4" value={formData.description} onChange={handleChange} required></textarea>
              </div>

              <div className="grid-cols-2" style={{ gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Category <span style={{color:'var(--accent-pink)'}}>*</span></label>
                  <select name="category" className="input-field" value={formData.category} onChange={handleChange} required>
                    <option value="Merit">Merit Based</option>
                    <option value="Means">Means Based</option>
                    <option value="Minority">Minority</option>
                    <option value="Women">For Women</option>
                    <option value="Disabilities">For Disabilities</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Education Level <span style={{color:'var(--accent-pink)'}}>*</span></label>
                  <select name="education_level" className="input-field" value={formData.education_level} onChange={handleChange} required>
                    <option value="School">School (Class 1-12)</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Ph.D.">Ph.D.</option>
                  </select>
                </div>
              </div>

              <div className="grid-cols-3" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Amount Value (₹)</label>
                  <input type="number" name="amount_value" className="input-field" value={formData.amount_value} onChange={handleChange} />
                </div>
                <div className="input-group">
                  <label className="input-label">State</label>
                  <input type="text" name="state" className="input-field" value={formData.state} onChange={handleChange} placeholder="e.g. Maharashtra" />
                </div>
                <div className="input-group">
                  <label className="input-label">Max Family Income</label>
                  <input type="number" name="max_income_limit" className="input-field" value={formData.max_income_limit} onChange={handleChange} />
                </div>
              </div>
              
              <div className="grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Deadline <span style={{color:'var(--accent-pink)'}}>*</span></label>
                  <input type="date" name="deadline" className="input-field" value={formData.deadline} onChange={handleChange} required />
                </div>
                <div className="input-group">
                  <label className="input-label">Official Apply Link</label>
                  <input type="url" name="link" className="input-field" value={formData.link} onChange={handleChange} />
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-gradient">{isEditing ? 'Save Changes' : 'Add Scholarship'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </ProtectedRoute>
  );
}
