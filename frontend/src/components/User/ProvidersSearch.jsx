// src/components/User/ProvidersSearch.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProviderService, CategoryService } from '../../services/api';

export default function ProvidersSearch() {
  const [providers,  setProviders]  = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [filters,    setFilters]    = useState({ name: '', category: '', location: '', sort_by: 'rating' });
  const navigate = useNavigate();

  useEffect(() => {
    CategoryService.list().then(r => setCategories(r.data.categories || [])).catch(() => {});
    load();
  }, []);

  const load = async (f = filters) => {
    setLoading(true);
    try {
      const r = await ProviderService.list({ ...f, per_page: 30 });
      setProviders(r.data.providers || []);
    } catch {} finally { setLoading(false); }
  };

  const handleSearch = e => { e.preventDefault(); load(filters); };
  const setF = (k, v) => setFilters(p => ({ ...p, [k]: v }));

  return (
    <div className="fade-in">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="card p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-3"><label className="form-label small fw-semibold">Name</label><input className="form-control" placeholder="Search provider…" value={filters.name} onChange={e => setF('name', e.target.value)} /></div>
          <div className="col-md-3"><label className="form-label small fw-semibold">Category</label>
            <select className="form-select" value={filters.category} onChange={e => setF('category', e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-2"><label className="form-label small fw-semibold">Location</label><input className="form-control" placeholder="City…" value={filters.location} onChange={e => setF('location', e.target.value)} /></div>
          <div className="col-md-2"><label className="form-label small fw-semibold">Sort By</label>
            <select className="form-select" value={filters.sort_by} onChange={e => setF('sort_by', e.target.value)}>
              <option value="rating">Highest Rated</option>
              <option value="name">Name</option>
            </select>
          </div>
          <div className="col-md-2"><button type="submit" className="btn btn-primary w-100"> Search</button></div>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      ) : (
        <div className="row g-3">
          {providers.length === 0 && <div className="col-12 text-center text-muted py-5">No providers found. Try adjusting your filters.</div>}
          {providers.map(p => (
            <div key={p._id} className="col-md-6 col-lg-4">
              <div className="card h-100 p-3" style={{ cursor: 'pointer' }} onClick={() => navigate(`/dashboard/book?provider=${p._id}`)}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255, 107, 0, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                    {p.symbol || p.specialty?.charAt(0) || ''}
                  </div>
                  <div>
                    <div className="fw-bold" style={{ fontSize: 14 }}>{p.name}</div>
                    <div className="text-muted small">{p.specialty}</div>
                  </div>
                </div>
                <div className="d-flex justify-content-between small text-muted mb-2">
                  <span> {p.rating?.toFixed(1) || '–'} ({p.total_ratings || 0})</span>
                  <span> {p.location || 'N/A'}</span>
                </div>
                {p.consultation_fee > 0 && <div className="small text-muted mb-2"> ₹{p.consultation_fee} ·  {p.avg_duration_minutes} min</div>}
                <div className="small text-muted mb-3">{p.bio?.slice(0, 80)}{p.bio?.length > 80 ? '…' : ''}</div>
                <button className="btn btn-primary btn-sm w-100 mt-auto">Book Appointment</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
