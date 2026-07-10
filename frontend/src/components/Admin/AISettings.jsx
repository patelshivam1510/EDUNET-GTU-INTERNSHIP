// src/components/Admin/AISettings.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { AIService } from '../../services/api';

export default function AISettings() {
  const [instructions, setInstructions] = useState(null);
  const [loading, setLoading]           = useState(true);
  const [saving,  setSaving]            = useState(false);

  useEffect(() => {
    AIService.getInstructions().then(r => setInstructions(r.data.instructions)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const set = (path, value) => {
    const keys = path.split('.');
    setInstructions(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      let ref = next;
      for (let i = 0; i < keys.length - 1; i++) ref = ref[keys[i]];
      ref[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await AIService.updateInstructions(instructions);
      toast.success('AI instructions saved');
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!instructions) return null;

  const rules    = instructions.scheduling_rules || {};
  const priority = instructions.priority_rules   || {};

  return (
    <div className="fade-in" style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div className="ai-panel mb-4">
        <div className="d-flex align-items-center gap-2 mb-1">
          <span style={{ fontSize: 24 }}></span>
          <div>
            <div className="fw-bold">IBM Granite AI Agent Configuration</div>
            <div className="text-muted small">Customize the AI assistant's behavior, personality, and scheduling rules</div>
          </div>
        </div>
      </div>

      {/* Personality */}
      <div className="card p-4 mb-3">
        <h6 className="fw-bold mb-3 text-uppercase small text-muted" style={{ letterSpacing: 1 }}>Agent Personality</h6>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Personality Description</label>
            <input className="form-control" value={instructions.personality || ''} onChange={e => set('personality', e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Tone</label>
            <select className="form-select" value={instructions.tone || 'friendly but professional'} onChange={e => set('tone', e.target.value)}>
              <option>friendly but professional</option>
              <option>formal</option>
              <option>casual</option>
              <option>empathetic</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Reminder Style</label>
            <select className="form-select" value={instructions.reminder_style || 'friendly'} onChange={e => set('reminder_style', e.target.value)}>
              <option>friendly</option>
              <option>formal</option>
              <option>brief</option>
            </select>
          </div>
        </div>
      </div>

      {/* Scheduling Rules */}
      <div className="card p-4 mb-3">
        <h6 className="fw-bold mb-3 text-uppercase small text-muted" style={{ letterSpacing: 1 }}>Scheduling Rules</h6>
        <div className="row g-3">
          <div className="col-md-4"><label className="form-label small fw-semibold">Max Daily Bookings per Provider</label><input type="number" className="form-control" value={rules.max_daily_bookings_per_provider||30} onChange={e => set('scheduling_rules.max_daily_bookings_per_provider', +e.target.value)} /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">Default Appointment Duration (min)</label><input type="number" className="form-control" value={rules.default_appointment_duration_minutes||30} onChange={e => set('scheduling_rules.default_appointment_duration_minutes', +e.target.value)} /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">Buffer Between Appointments (min)</label><input type="number" className="form-control" value={rules.buffer_between_appointments_minutes||5} onChange={e => set('scheduling_rules.buffer_between_appointments_minutes', +e.target.value)} /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">Max Advance Booking Days</label><input type="number" className="form-control" value={rules.max_advance_booking_days||60} onChange={e => set('scheduling_rules.max_advance_booking_days', +e.target.value)} /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">Min Advance Booking Hours</label><input type="number" className="form-control" value={rules.min_advance_booking_hours||1} onChange={e => set('scheduling_rules.min_advance_booking_hours', +e.target.value)} /></div>
          <div className="col-md-4 d-flex align-items-end">
            <div>
              <div className="form-check"><input type="checkbox" className="form-check-input" id="same_day" checked={!!rules.allow_same_day_booking} onChange={e => set('scheduling_rules.allow_same_day_booking', e.target.checked)} /><label className="form-check-label small" htmlFor="same_day">Allow Same-Day Booking</label></div>
              <div className="form-check"><input type="checkbox" className="form-check-input" id="emergency" checked={!!rules.emergency_booking_allowed} onChange={e => set('scheduling_rules.emergency_booking_allowed', e.target.checked)} /><label className="form-check-label small" htmlFor="emergency">Allow Emergency Booking</label></div>
            </div>
          </div>
        </div>
      </div>

      {/* Policies */}
      <div className="card p-4 mb-3">
        <h6 className="fw-bold mb-3 text-uppercase small text-muted" style={{ letterSpacing: 1 }}>Policies</h6>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label small fw-semibold">Cancellation Policy</label><textarea className="form-control" rows={2} value={instructions.cancellation_policy||''} onChange={e => set('cancellation_policy', e.target.value)} /></div>
          <div className="col-md-6"><label className="form-label small fw-semibold">Late Arrival Policy</label><textarea className="form-control" rows={2} value={instructions.late_arrival_policy||''} onChange={e => set('late_arrival_policy', e.target.value)} /></div>
        </div>
      </div>

      {/* Raw JSON editor */}
      <div className="card p-4 mb-4">
        <h6 className="fw-bold mb-3 text-uppercase small text-muted" style={{ letterSpacing: 1 }}>Full JSON (Advanced)</h6>
        <textarea className="form-control font-monospace small" rows={14}
          value={JSON.stringify(instructions, null, 2)}
          onChange={e => { try { setInstructions(JSON.parse(e.target.value)); } catch {} }}
        />
        <div className="text-muted small mt-1"> Edit carefully. Invalid JSON will not be saved.</div>
      </div>

      <button className="btn btn-primary w-100 mb-4" onClick={handleSave} disabled={saving}>
        {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}
         Save AI Instructions
      </button>
    </div>
  );
}
