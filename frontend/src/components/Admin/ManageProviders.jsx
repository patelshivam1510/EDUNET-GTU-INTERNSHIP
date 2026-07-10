// src/components/Admin/ManageProviders.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { AdminService } from '../../services/api';

export default function ManageProviders() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter,  setFilter]      = useState('all');
  const [total,   setTotal]       = useState(0);
  const [page,    setPage]        = useState(1);

  const load = async (p = 1, f = filter) => {
    setLoading(true);
    try {
      const params = { page: p, per_page: 20 };
      if (f === 'approved')   params.approved = 'true';
      if (f === 'unapproved') params.approved = 'false';
      const r = await AdminService.listProviders(params);
      setProviders(r.data.providers || []);
      setTotal(r.data.total || 0);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(page, filter); }, [page, filter]);

  const handleApprove = async (id) => {
    try {
      await AdminService.approveProvider(id);
      toast.success('Provider approved');
      load(page, filter);
    } catch { toast.error('Failed'); }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Rejection reason:');
    if (reason === null) return;
    try {
      await AdminService.rejectProvider(id, { reason });
      toast.success('Provider rejected');
      load(page, filter);
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this provider?')) return;
    try {
      await AdminService.deleteProvider(id);
      toast.success('Provider deleted');
      load(page, filter);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="d-flex gap-2 mb-3">
        {[['all','All'], ['unapproved','Pending'], ['approved','Approved']].map(([v, l]) => (
          <button key={v} className={`btn btn-sm ${filter === v ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => { setFilter(v); setPage(1); }}>{l}</button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="text-center py-5"><div className="spinner-border text-primary" /></div> : (
          <div className="table-responsive">
            <table className="table table-hover mb-0" style={{ fontSize: 13 }}>
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 11 }}>
                <tr><th>Name</th><th>Specialty</th><th>Category</th><th>Location</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {providers.map(p => (
                  <tr key={p._id}>
                    <td className="fw-semibold">{p.name}</td>
                    <td className="text-muted">{p.specialty}</td>
                    <td>{p.category_id}</td>
                    <td>{p.location || '–'}</td>
                    <td>
                      <span className={`badge ${p.approved ? 'bg-success' : 'bg-warning text-dark'}`}>
                        {p.approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1 flex-wrap">
                        {!p.approved && <button className="btn btn-xs btn-success" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleApprove(p._id)}>Approve</button>}
                        {!p.approved && <button className="btn btn-xs btn-danger"  style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleReject(p._id)}>Reject</button>}
                        <button className="btn btn-xs btn-outline-danger" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleDelete(p._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {providers.length === 0 && <tr><td colSpan={6} className="text-center text-muted py-4">No providers found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="card-footer d-flex justify-content-between align-items-center small text-muted">
          <span>{total} total providers</span>
          <div className="d-flex gap-1">
            <button className="btn btn-xs btn-outline-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Prev</button>
            <span className="px-2">Page {page}</span>
            <button className="btn btn-xs btn-outline-secondary" disabled={providers.length < 20} onClick={() => setPage(p => p + 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
