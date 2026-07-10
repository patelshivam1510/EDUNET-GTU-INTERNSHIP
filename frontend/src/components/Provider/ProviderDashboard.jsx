// src/components/Provider/ProviderDashboard.js
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AppointmentService, ProviderService } from '../../services/api';
import { toast } from 'react-toastify';
import { FaCalendarDay, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';

const StatusBadge = ({ s }) => {
  const map = { pending:'status-pending', confirmed:'status-confirmed', approved:'status-approved', cancelled:'status-cancelled', completed:'status-completed', rejected:'status-rejected' };
  return <span className={`status-badge ${map[s]||''}`}>{s}</span>;
};

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [today,    setToday]    = useState([]);
  const [pending,  setPending]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const dateStr = new Date().toISOString().split('T')[0];
      const [schRes, profRes] = await Promise.all([
        AppointmentService.schedule({ date: dateStr }),
        ProviderService.myProfile(),
      ]);
      setToday(schRes.data.appointments || []);
      setProvider(profRes.data.provider);

      // Pending appointments
      const allRes = await ProviderService.providerApts(profRes.data.provider?._id, { per_page: 100 });
      const pendingApts = (allRes.data.appointments || []).filter(a => a.status === 'pending');
      setPending(pendingApts);
    } catch {}
    finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    try {
      await fetch(`/api/appointments/${id}/approve`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('trustscan_token')}` } });
      toast.success('Appointment approved');
      loadData();
    } catch { toast.error('Failed'); }
  };

  const handleReject = async (id) => {
    try {
      const r = window.prompt('Rejection reason:');
      if (r === null) return;
      await fetch(`/api/appointments/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason: r }), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('trustscan_token')}` } });
      toast.success('Appointment rejected');
      loadData();
    } catch { toast.error('Failed'); }
  };

  const handleComplete = async (id) => {
    try {
      await fetch(`/api/appointments/${id}/complete`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('trustscan_token')}` } });
      toast.success('Marked complete');
      loadData();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="d-flex justify-content-center align-items-center" style={{ height: 300 }}><div className="spinner-border text-primary" /></div>;

  const completed = today.filter(a => a.status === 'completed').length;
  const cancelled = today.filter(a => a.status === 'cancelled').length;

  return (
    <div className="fade-in">
      {/* Greeting */}
      <div className="mb-4">
        <h2 style={{ fontWeight: 700, marginBottom: 4 }}>Welcome back, Dr. {user?.name?.split(' ')[0]} </h2>
        <p className="text-muted small">Here's your practice overview for today</p>
      </div>

      {!provider?.approved && (
        <div className="alert alert-warning small mb-3">
           Your provider account is awaiting admin approval. You'll be notified once approved.
        </div>
      )}

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: "Today's Appointments", value: today.length,   icon: <FaCalendarDay />, color: 'rgba(255, 107, 0, 0.1)', accent: '#FF6B00' },
          { label: 'Completed Today',       value: completed,      icon: <FaCheckCircle />, color: '#d1fae5', accent: '#10b981' },
          { label: 'Cancelled Today',       value: cancelled,      icon: <FaTimesCircle />, color: '#fee2e2', accent: '#ef4444' },
          { label: 'Pending Approval',      value: pending.length, icon: <FaClock />, color: '#fef9c3', accent: '#f59e0b' },
        ].map(s => (
          <div key={s.label} className="col-6 col-lg-3">
            <div className="stat-card">
              <div className="d-flex align-items-center gap-3">
                <div className="stat-icon" style={{ background: s.color, color: s.accent }}>{s.icon}</div>
                <div>
                  <div className="stat-value" style={{ color: s.accent }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Approvals */}
      {pending.length > 0 && (
        <div className="card mb-4">
          <div className="card-header d-flex align-items-center gap-2">
            <span> Pending Approvals</span>
            <span className="badge bg-warning text-dark">{pending.length}</span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0 small">
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 11 }}>
                <tr><th>Patient</th><th>Date</th><th>Time</th><th>Service</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {pending.slice(0, 5).map(a => (
                  <tr key={a._id}>
                    <td className="fw-semibold">{a.user_name}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.service_type}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button className="btn btn-xs btn-success" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleApprove(a._id)}>✓ Approve</button>
                        <button className="btn btn-xs btn-danger"  style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleReject(a._id)}>✗ Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Today's Schedule */}
      <div className="card">
        <div className="card-header d-flex justify-content-between">
          <span> Today's Schedule ({new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })})</span>
          <a href="/provider/schedule" className="btn btn-sm btn-outline-primary">Full Schedule</a>
        </div>
        {today.length === 0 ? (
          <div className="card-body text-center py-5">
            <div style={{ fontSize: 48 }}></div>
            <p className="text-muted mt-2">No appointments scheduled for today</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0 small">
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 11 }}>
                <tr><th>Time</th><th>Patient</th><th>Service</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {today.map(a => (
                  <tr key={a._id}>
                    <td className="fw-bold">{a.time}</td>
                    <td>{a.user_name}</td>
                    <td>{a.service_type}</td>
                    <td><StatusBadge s={a.status} /></td>
                    <td>
                      {['confirmed','approved'].includes(a.status) && (
                        <button className="btn btn-xs btn-outline-success" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleComplete(a._id)}>Mark Complete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
