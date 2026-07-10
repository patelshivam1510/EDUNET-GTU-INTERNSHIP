// src/components/User/UserDashboard.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaBell } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

const StatusBadge = ({ status }) => {
  const map = { pending: 'status-pending', confirmed: 'status-confirmed', approved: 'status-approved', cancelled: 'status-cancelled', completed: 'status-completed', rejected: 'status-rejected' };
  return <span className={`status-badge ${map[status] || ''}`}>{status}</span>;
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/users/dashboard').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: 300 }}>
      <div className="spinner-border text-primary" />
    </div>
  );

  const stats = data?.stats || {};
  const upcoming = data?.upcoming_appointments || [];

  return (
    <div className="fade-in">
      {/* Greeting */}
      <div className="mb-4">
        <h2 style={{ fontWeight: 700, marginBottom: 4 }}>Good {getGreeting()}, {user?.name?.split(' ')[0]} </h2>
        <p className="text-muted small mb-0">Here's your appointment overview</p>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Appointments', value: stats.total || 0,     icon: <FaCalendarAlt />, color: 'rgba(255, 107, 0, 0.1)', accent: '#FF6B00' },
          { label: 'Completed',          value: stats.completed || 0, icon: <FaCheckCircle />, color: '#d1fae5', accent: '#10b981' },
          { label: 'Cancelled',          value: stats.cancelled || 0, icon: <FaTimesCircle />, color: '#fee2e2', accent: '#ef4444' },
          { label: 'Notifications',      value: stats.unread_notifications || 0, icon: <FaBell />, color: '#fef9c3', accent: '#f59e0b' },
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

      {/* Quick Actions */}
      <div className="row g-3 mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header">Quick Actions</div>
            <div className="card-body d-flex flex-wrap gap-2">
              <Link to="/dashboard/book" className="btn btn-primary"> Book Appointment</Link>
              <Link to="/dashboard/appointments" className="btn btn-outline-primary"> View All Appointments</Link>
              <Link to="/dashboard/providers" className="btn btn-outline-secondary"> Find Providers</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span>Upcoming Appointments</span>
          <Link to="/dashboard/appointments" className="btn btn-sm btn-outline-primary">View All</Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="card-body text-center py-5">
            <div style={{ fontSize: 48, marginBottom: 12 }}></div>
            <p className="text-muted mb-3">No upcoming appointments</p>
            <Link to="/dashboard/book" className="btn btn-primary btn-sm">Book Your First Appointment</Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 12 }}>
                <tr>
                  <th>Provider</th><th>Date</th><th>Time</th><th>Service</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody style={{ fontSize: 13 }}>
                {upcoming.map(a => (
                  <tr key={a._id}>
                    <td className="fw-semibold">{a.provider_name}</td>
                    <td>{formatDate(a.date)}</td>
                    <td>{a.time}</td>
                    <td>{a.service_type}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td><Link to={`/dashboard/appointments/${a._id}`} className="btn btn-xs btn-outline-primary" style={{ fontSize: 11, padding: '2px 8px' }}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* AI Banner */}
      <div className="ai-panel mt-4">
        <div className="d-flex align-items-start gap-3">
          <div className="ai-icon"></div>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>AI Smart Scheduling Active</div>
            <p className="text-muted small mb-2">IBM Granite AI is analyzing provider schedules to recommend the best slots with minimum waiting times.</p>
            <Link to="/dashboard/book" className="btn btn-sm btn-primary">Get AI Slot Recommendation</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
};

const formatDate = d => {
  try {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return d; }
};
