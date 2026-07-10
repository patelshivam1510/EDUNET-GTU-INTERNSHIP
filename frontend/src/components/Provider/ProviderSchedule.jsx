// src/components/Provider/ProviderSchedule.js
import React, { useEffect, useState } from 'react';
import { ProviderService } from '../../services/api';

const StatusBadge = ({ s }) => {
  const map = { pending:'status-pending', confirmed:'status-confirmed', approved:'status-approved', cancelled:'status-cancelled', completed:'status-completed', rejected:'status-rejected' };
  return <span className={`status-badge ${map[s]||''}`}>{s}</span>;
};

export default function ProviderSchedule() {
  const [schedule, setSchedule] = useState({});
  const [dates,    setDates]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [weekStart, setWeekStart] = useState('');

  const load = async (ws = '') => {
    setLoading(true);
    try {
      const r = await ProviderService.getSchedule(ws ? { week_start: ws } : {});
      setSchedule(r.data.schedule || {});
      setDates(r.data.dates || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const prevWeek = () => {
    const d = new Date(dates[0]); d.setDate(d.getDate() - 7);
    const ws = d.toISOString().split('T')[0];
    setWeekStart(ws); load(ws);
  };
  const nextWeek = () => {
    const d = new Date(dates[0]); d.setDate(d.getDate() + 7);
    const ws = d.toISOString().split('T')[0];
    setWeekStart(ws); load(ws);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fade-in">
      {/* Week Navigation */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn btn-sm btn-outline-secondary" onClick={prevWeek}>← Prev Week</button>
        <span className="fw-semibold small">
          {dates[0]} – {dates[6]}
        </span>
        <button className="btn btn-sm btn-outline-secondary" onClick={nextWeek}>Next Week →</button>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      ) : (
        <div className="row g-2">
          {dates.map(date => {
            const apts   = schedule[date] || [];
            const isToday = date === today;
            return (
              <div key={date} className="col-12 col-md-6 col-lg-3">
                <div className="card p-2 h-100" style={{ borderColor: isToday ? '#FF6B00' : 'var(--border)', background: isToday ? 'rgba(255, 107, 0, 0.1)' : 'transparent' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: isToday ? '#FF6B00' : 'var(--dark)' }}>
                    {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    {isToday && <span className="badge bg-primary ms-2" style={{ fontSize: 9 }}>TODAY</span>}
                  </div>
                  {apts.length === 0 ? (
                    <div className="text-muted small text-center py-3">No appointments</div>
                  ) : apts.map(a => (
                    <div key={a._id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 6, padding: '8px 10px', marginBottom: 6, fontSize: 12 }}>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold">{a.time}</span>
                        <StatusBadge s={a.status} />
                      </div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{a.user_name}</div>
                      <div style={{ fontSize: 11 }}>{a.service_type}</div>
                    </div>
                  ))}
                  <div className="mt-auto pt-2 text-muted small text-center">{apts.length} apt{apts.length !== 1 ? 's' : ''}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
