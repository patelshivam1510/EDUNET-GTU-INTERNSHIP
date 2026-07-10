// src/components/Admin/AdminAppointments.js
import React, { useEffect, useState } from 'react';
import { AdminService } from '../../services/api';

const StatusBadge = ({ s }) => {
  const map = { pending:'status-pending', confirmed:'status-confirmed', approved:'status-approved', cancelled:'status-cancelled', completed:'status-completed', rejected:'status-rejected' };
  return <span className={`status-badge ${map[s]||''}`}>{s}</span>;
};

export default function AdminAppointments() {
  const [apts,    setApts]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [statusF, setStatusF] = useState('');
  const [dateF,   setDateF]   = useState('');

  const load = async (p = 1, sf = statusF, df = dateF) => {
    setLoading(true);
    try {
      const params = { page: p, per_page: 20 };
      if (sf) params.status = sf;
      if (df) params.date   = df;
      const r = await AdminService.allAppointments(params);
      setApts(r.data.appointments || []);
      setTotal(r.data.total || 0);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(page, statusF, dateF); }, [page, statusF, dateF]);

  return (
    <div className="fade-in">
      {/* Filters */}
      <div className="row g-2 mb-3">
        <div className="col-auto">
          <select className="form-select form-select-sm" value={statusF} onChange={e => { setStatusF(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {['pending','confirmed','approved','completed','cancelled','rejected'].map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
            ))}
          </select>
        </div>
        <div className="col-auto">
          <input type="date" className="form-control form-control-sm" value={dateF} onChange={e => { setDateF(e.target.value); setPage(1); }} />
        </div>
        <div className="col-auto">
          <button className="btn btn-sm btn-outline-secondary" onClick={() => { setStatusF(''); setDateF(''); setPage(1); }}>Clear</button>
        </div>
        <div className="col-auto ms-auto small text-muted align-self-center">{total} total</div>
      </div>

      <div className="card">
        {loading ? <div className="text-center py-5"><div className="spinner-border text-primary" /></div> : (
          <div className="table-responsive">
            <table className="table table-hover mb-0" style={{ fontSize: 12 }}>
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 11 }}>
                <tr><th>Patient</th><th>Provider</th><th>Date</th><th>Time</th><th>Service</th><th>Status</th></tr>
              </thead>
              <tbody>
                {apts.map(a => (
                  <tr key={a._id}>
                    <td className="fw-semibold">{a.user_name}</td>
                    <td>{a.provider_name}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.service_type}</td>
                    <td><StatusBadge s={a.status} /></td>
                  </tr>
                ))}
                {apts.length === 0 && <tr><td colSpan={6} className="text-center text-muted py-4">No appointments found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="card-footer d-flex justify-content-between small text-muted">
          <span>{apts.length} of {total}</span>
          <div className="d-flex gap-1">
            <button className="btn btn-xs btn-outline-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Prev</button>
            <span className="px-2">Page {page}</span>
            <button className="btn btn-xs btn-outline-secondary" disabled={apts.length < 20} onClick={() => setPage(p => p + 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
