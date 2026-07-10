// src/components/User/MyAppointments.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppointmentService } from '../../services/api';

const STATUSES = ['all', 'pending', 'confirmed', 'approved', 'completed', 'cancelled', 'rejected'];

const StatusBadge = ({ status }) => {
  const map = { pending: 'status-pending', confirmed: 'status-confirmed', approved: 'status-approved', cancelled: 'status-cancelled', completed: 'status-completed', rejected: 'status-rejected' };
  return <span className={`status-badge ${map[status] || ''}`}>{status}</span>;
};

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('all');
  const [total,     setTotal]     = useState(0);
  const [page,      setPage]      = useState(1);
  const [cancelId,  setCancelId]  = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const load = async (p = 1, f = filter) => {
    setLoading(true);
    try {
      const params = { page: p, per_page: 10 };
      if (f !== 'all') params.status = f;
      const r = await AppointmentService.myList(params);
      setAppointments(r.data.appointments || []);
      setTotal(r.data.total || 0);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(page, filter); }, [page, filter]);

  const handleCancel = async () => {
    try {
      await AppointmentService.cancel(cancelId, { reason: cancelReason });
      toast.success('Appointment cancelled');
      setCancelId(null);
      setCancelReason('');
      load(page, filter);
    } catch (err) { toast.error(err.response?.data?.error || 'Cancel failed'); }
  };

  return (
    <div className="fade-in">
      {/* Filter Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {STATUSES.map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => { setFilter(s); setPage(1); }}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
            {s === 'all' && ` (${total})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-5">
          <div style={{ fontSize: 48 }}></div>
          <p className="text-muted mt-2 mb-3">No appointments found</p>
          <Link to="/dashboard/book" className="btn btn-primary btn-sm mx-auto" style={{ width: 'fit-content' }}>Book an Appointment</Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 12 }}>
                <tr>
                  <th>Provider</th><th>Date</th><th>Time</th><th>Service</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: 13 }}>
                {appointments.map(a => (
                  <tr key={a._id}>
                    <td className="fw-semibold">{a.provider_name}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.service_type}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      <div className="d-flex gap-1">
                        <Link to={`/dashboard/appointments/${a._id}`} className="btn btn-xs btn-outline-primary" style={{ fontSize: 11, padding: '2px 8px' }}>View</Link>
                        {['pending','confirmed','approved'].includes(a.status) && (
                          <button className="btn btn-xs btn-outline-danger" style={{ fontSize: 11, padding: '2px 8px' }}
                            onClick={() => setCancelId(a._id)}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="card-footer d-flex justify-content-between align-items-center small text-muted">
            <span>Showing {appointments.length} of {total}</span>
            <div className="d-flex gap-1">
              <button className="btn btn-xs btn-outline-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Prev</button>
              <span className="px-2">Page {page}</span>
              <button className="btn btn-xs btn-outline-secondary" disabled={appointments.length < 10} onClick={() => setPage(p => p + 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Next</button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelId && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,.4)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title">Cancel Appointment</h5><button className="btn-close" onClick={() => setCancelId(null)} /></div>
              <div className="modal-body">
                <p className="text-muted small">Please provide a reason for cancellation (optional)</p>
                <textarea className="form-control" rows={3} placeholder="Reason for cancellation…" value={cancelReason} onChange={e => setCancelReason(e.target.value)} />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setCancelId(null)}>Keep Appointment</button>
                <button className="btn btn-danger" onClick={handleCancel}>Confirm Cancellation</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
