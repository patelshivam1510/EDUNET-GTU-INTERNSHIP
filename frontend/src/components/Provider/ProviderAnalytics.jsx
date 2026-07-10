// src/components/Provider/ProviderAnalytics.js
import React, { useEffect, useState } from 'react';
import { ProviderService } from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';

import { FaCalendarAlt, FaCheckCircle, FaStar, FaClock } from 'react-icons/fa';

const COLORS = ['#FF6B00','#10b981','#f59e0b','#ef4444','#7c5cd8'];

export default function ProviderAnalytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ProviderService.analytics().then(r => setData(r.data.analytics)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!data) return <div className="text-center py-5 text-muted">No analytics data available</div>;

  const monthlyData = Object.entries(data.monthly_stats || {}).slice(-6).map(([k, v]) => ({ month: k.slice(5), count: v }));
  const hourData    = Object.entries(data.hour_distribution || {}).sort(([a],[b]) => a.localeCompare(b)).map(([h, c]) => ({ hour: `${h}:00`, count: c }));
  const pieData     = [
    { name: 'Completed', value: data.completed || 0 },
    { name: 'Cancelled', value: data.cancelled || 0 },
    { name: 'Pending',   value: data.pending   || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="fade-in">
      {/* Summary Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Appointments', value: data.total || 0,              icon: <FaCalendarAlt />, color: 'rgba(255, 107, 0, 0.1)', accent: '#FF6B00' },
          { label: 'Completed',          value: data.completed || 0,          icon: <FaCheckCircle />, color: '#d1fae5', accent: '#10b981' },
          { label: 'Avg Rating',         value: `${data.average_rating || 0}`, icon: <FaStar />, color: '#fef9c3', accent: '#f59e0b' },
          { label: 'Avg Wait (min)',      value: data.average_waiting_minutes, icon: <FaClock />, color: '#f5f3ff', accent: '#7c5cd8' },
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

      {/* AI Insight */}
      {data.ai_insight && (
        <div className="ai-panel mb-4">
          <div className="d-flex gap-2 mb-1"><span style={{ fontSize: 20 }}></span><span className="fw-bold">AI Analytics Insight</span></div>
          <p className="text-muted small mb-0">{data.ai_insight}</p>
        </div>
      )}

      <div className="row g-4">
        {/* Monthly Trend */}
        <div className="col-lg-8">
          <div className="card p-3">
            <div className="card-header border-0 pb-2 fw-bold small">Monthly Appointments Trend</div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3b82d4" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Pie */}
        <div className="col-lg-4">
          <div className="card p-3 h-100">
            <div className="card-header border-0 pb-2 fw-bold small">Status Distribution</div>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} style={{ fontSize: 11 }}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-center text-muted py-4 small">No data yet</div>}
          </div>
        </div>

        {/* Hour Distribution */}
        <div className="col-12">
          <div className="card p-3">
            <div className="card-header border-0 pb-2 fw-bold small">Appointments by Hour</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82d4" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
