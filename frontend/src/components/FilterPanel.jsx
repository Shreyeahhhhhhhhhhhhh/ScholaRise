export default function FilterPanel({ filters, setFilters, onApply }) {
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleClear = () => {
    setFilters({ category: '', education_level: '', state: '', max_income: '', is_verified: false });
  };

  return (
    <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '100px', boxShadow: '0 0 40px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <h3 className="heading-sm" style={{ color: 'var(--text-primary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Filters</h3>
        <button onClick={handleClear} style={{ color: 'var(--accent-pink)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', background: 'transparent', border: 'none', cursor: 'pointer' }}>Clear</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="input-label" htmlFor="category" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Category</label>
          <select 
            id="category" name="category" className="input-field" 
            value={filters.category} onChange={handleChange} 
            style={{ appearance: 'auto', background: 'var(--input-bg)', cursor: 'pointer', color: 'var(--text-primary)' }}
          >
            <option value="">All Categories</option>
            <option value="General">General</option>
            <option value="OBC">OBC</option>
            <option value="SC">SC</option>
            <option value="ST">ST</option>
            <option value="EWS">EWS</option>
            <option value="Minority">Minority</option>
            <option value="Women">For Women</option>
            <option value="Disabilities">For Disabilities</option>
            <option value="Merit">Merit Based</option>
            <option value="Means">Means Based</option>
          </select>
        </div>

        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="input-label" htmlFor="education_level" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Education</label>
          <select 
            id="education_level" name="education_level" className="input-field" 
            value={filters.education_level} onChange={handleChange} 
            style={{ appearance: 'none', background: 'var(--input-bg)', cursor: 'pointer', backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22rgba(255,255,255,0.5)%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
          >
            <option value="">All Levels</option>
            <option value="School">School (Class 1-12)</option>
            <option value="Undergraduate">Undergraduate</option>
            <option value="Postgraduate">Postgraduate</option>
            <option value="Ph.D.">Ph.D.</option>
          </select>
        </div>

        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="input-label" htmlFor="state" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Region</label>
          <select 
            id="state" name="state" className="input-field" 
            value={filters.state} onChange={handleChange} 
            style={{ appearance: 'none', background: 'var(--input-bg)', cursor: 'pointer', backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22rgba(255,255,255,0.5)%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
          >
            <option value="">All States / Pan India</option>
            <option value="Central">Central Govt (All India)</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Delhi">Delhi</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Gujarat">Gujarat</option>
            <option value="Rajasthan">Rajasthan</option>
            <option value="Kerala">Kerala</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="West Bengal">West Bengal</option>
            <option value="Bihar">Bihar</option>
            <option value="Assam">Assam</option>
            <option value="Telangana">Telangana</option>
            <option value="Punjab">Punjab</option>
            <option value="Haryana">Haryana</option>
            <option value="Jharkhand">Jharkhand</option>
          </select>
        </div>
        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="input-label" htmlFor="max_income" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Max Income</label>
          <select 
            id="max_income" name="max_income" className="input-field" 
            value={filters.max_income} onChange={handleChange} 
            style={{ appearance: 'none', background: 'var(--input-bg)', cursor: 'pointer', backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22rgba(255,255,255,0.5)%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
          >
            <option value="">Any Income Level</option>
            <option value="50000">Up to ₹50,000</option>
            <option value="80000">Up to ₹80,000</option>
            <option value="100000">Up to ₹1,00,000</option>
            <option value="250000">Up to ₹2,50,000</option>
            <option value="500000">Up to ₹5,00,000</option>
            <option value="800000">Up to ₹8,00,000</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0' }}>
          <input 
            type="checkbox" 
            id="is_verified" 
            name="is_verified" 
            checked={!!filters.is_verified}
            onChange={(e) => setFilters({ ...filters, is_verified: e.target.checked })}
            style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
          />
          <label htmlFor="is_verified" style={{ fontSize: '0.9rem', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 500 }}>
            Curated & Verified Only
          </label>
        </div>

        <button 
          onClick={onApply} 
          className="btn btn-gradient" 
          style={{ width: '100%', marginTop: '0.5rem' }}
        >
          Apply Filters
        </button>

      </div>
      
      <style jsx>{`
        select option {
          background-color: #1a1a1a !important;
          color: white !important;
          padding: 10px;
        }
      `}</style>
    </div>
  );
}
