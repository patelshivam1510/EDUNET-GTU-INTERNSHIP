// src/components/Admin/AdminDashboard.js
import React, { useEffect, useState } from 'react';
import { AdminService } from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['#FF6B00','#10b981','#f59e0b','#ef4444','#7c5cd8'];

import { FaUsers, FaUserMd, FaCalendarAlt, FaCalendarDay, FaCheckCircle, FaUserPlus } from 'react-icons/fa';

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AdminService.dashboard().then(r => setData(r.data.dashboard)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSeed = async () => {
    try {
      await AdminService.seedData();
      alert('Default categories seeded successfully!');
    } catch (err) { alert('Seed failed: ' + (err.response?.data?.message || err.message)); }
  };

  if (loading) return <div className="d-flex justify-content-center align-items-center" style={{ height: 300 }}><div className="spinner-border text-primary" /></div>;
  if (!data)   return null;

  const trendData = Object.entries(data.appointment_trends || {}).slice(-14).map(([k,v]) => ({ date: k.slice(5), count: v }));
  const peakData  = Object.entries(data.peak_hours || {}).sort(([a],[b]) => a.localeCompare(b)).map(([h,c]) => ({ hour: `${h}:00`, count: c }));
  const pieData   = [
    { name: 'Completed', value: data.completed  || 0 },
    { name: 'Cancelled', value: data.cancelled  || 0 },
    { name: 'Pending',   value: data.pending    || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="fade-in">
      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Users',      value: data.total_users,        icon: <FaUsers />, color: 'rgba(255, 107, 0, 0.1)', accent: '#FF6B00' },
          { label: 'Total Providers',  value: data.total_providers,    icon: <FaUserMd />, color: '#d1fae5', accent: '#10b981' },
          { label: 'Total Appointments',value: data.total_appointments, icon: <FaCalendarAlt />, color: '#f5f3ff', accent: '#7c5cd8' },
          { label: "Today's Bookings", value: data.today_appointments, icon: <FaCalendarDay />, color: '#fef9c3', accent: '#f59e0b' },
          { label: 'Completion Rate',  value: `${data.completion_rate}%`, icon: <FaCheckCircle />, color: '#dcfce7', accent: '#16a34a' },
          { label: 'New Users (Month)', value: data.new_users_this_month, icon: <FaUserPlus />, color: '#fee2e2', accent: '#dc2626' },
        ].map(s => (
          <div key={s.label} className="col-6 col-lg-4 col-xl-2">
            <div className="stat-card">
              <div className="stat-icon mb-2" style={{ background: s.color, color: s.accent }}>{s.icon}</div>
              <div className="stat-value" style={{ color: s.accent, fontSize: 22 }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insight */}
      {data.ai_insight && (
        <div className="ai-panel mb-4">
          <div className="d-flex gap-2 mb-1"><span style={{ fontSize: 20 }}></span><span className="fw-bold">AI Business Intelligence</span></div>
          <p className="text-muted small mb-0">{data.ai_insight}</p>
        </div>
      )}

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="card p-3">
            <div className="card-header border-0 pb-2 fw-bold small">Appointment Trend (Last 14 Days)</div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3b82d4" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card p-3 h-100">
            <div className="card-header border-0 pb-2 fw-bold small">Status Distribution</div>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} style={{ fontSize: 10 }}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-center text-muted small py-4">No data</div>}
          </div>
        </div>
      </div>

      {/* Peak Hours */}
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card p-3">
            <div className="card-header border-0 pb-2 fw-bold small">Peak Booking Hours</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={peakData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#7c5cd8" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card p-3 h-100">
            <div className="card-header border-0 pb-2 fw-bold small">Quick Actions</div>
            <div className="d-flex flex-column gap-2 mt-2">
              <a href="/admin/users"      className="btn btn-outline-primary  btn-sm text-start"> Manage Users</a>
              <a href="/admin/providers"  className="btn btn-outline-success  btn-sm text-start"> Approve Providers</a>
              <a href="/admin/categories" className="btn btn-outline-secondary btn-sm text-start"> Manage Categories</a>
              <a href="/admin/ai-settings"className="btn btn-outline-primary  btn-sm text-start"> AI Configuration</a>
              <button onClick={handleSeed} className="btn btn-outline-warning btn-sm text-start"> Seed Default Data</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
