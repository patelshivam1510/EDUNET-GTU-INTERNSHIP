// src/components/Provider/ProviderSettings.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { ProviderService } from '../../services/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function ProviderSettings() {
  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    ProviderService.myProfile().then(r => setProfile(r.data.provider)).catch(() => toast.error('Failed to load profile')).finally(() => setLoading(false));
  }, []);

  const set = (k, v) => setProfile(p => ({ ...p, [k]: v }));
  const setNested = (parent, k, v) => setProfile(p => ({ ...p, [parent]: { ...p[parent], [k]: v } }));
  const toggleDay = d => set('working_days', profile.working_days?.includes(d) ? profile.working_days.filter(x => x !== d) : [...(profile.working_days||[]), d]);

  const saveProfile = async e => {
    e.preventDefault(); setSaving(true);
    try {
      await ProviderService.updateProfile(profile);
      toast.success('Profile saved');
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const saveHours = async e => {
    e.preventDefault(); setSaving(true);
    try {
      await Promise.all([
        ProviderService.setWorkingHours({ start: profile.working_hours.start, end: profile.working_hours.end, working_days: profile.working_days }),
        ProviderService.setBreakTime({ start: profile.break_time.start, end: profile.break_time.end }),
      ]);
      toast.success('Schedule saved');
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!profile) return null;

  return (
    <div className="fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
      <ul className="nav nav-tabs mb-4">
        {['profile','schedule','services'].map(t => (
          <li key={t} className="nav-item"><button className={`nav-link ${activeTab===t?'active':''}`} onClick={() => setActiveTab(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</button></li>
        ))}
      </ul>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card p-4">
          <form onSubmit={saveProfile}>
            <div className="row g-3">
              <div className="col-md-6"><label className="form-label small fw-semibold">Display Name</label><input className="form-control" value={profile.name||''} onChange={e => set('name', e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={profile.phone||''} onChange={e => set('phone', e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Specialty</label><input className="form-control" value={profile.specialty||''} onChange={e => set('specialty', e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Qualifications</label><input className="form-control" value={profile.qualifications||''} onChange={e => set('qualifications', e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label small fw-semibold">Exp. Years</label><input type="number" className="form-control" value={profile.experience_years||0} onChange={e => set('experience_years', e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label small fw-semibold">Consultation Fee (₹)</label><input type="number" className="form-control" value={profile.consultation_fee||0} onChange={e => set('consultation_fee', e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label small fw-semibold">Avg Duration (min)</label><input type="number" className="form-control" value={profile.avg_duration_minutes||30} onChange={e => set('avg_duration_minutes', e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Location</label><input className="form-control" value={profile.location||''} onChange={e => set('location', e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Max Daily Appointments</label><input type="number" className="form-control" value={profile.max_daily_appointments||20} onChange={e => set('max_daily_appointments', e.target.value)} /></div>
              <div className="col-12"><label className="form-label small fw-semibold">Bio</label><textarea className="form-control" rows={3} value={profile.bio||''} onChange={e => set('bio', e.target.value)} /></div>
              <div className="col-12">
                <div className="form-check">
                  <input type="checkbox" className="form-check-input" id="approval_required" checked={profile.approval_required||false} onChange={e => set('approval_required', e.target.checked)} />
                  <label className="form-check-label small fw-semibold" htmlFor="approval_required">Require manual approval for bookings</label>
                </div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-4 w-100" disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}Save Profile
            </button>
          </form>
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="card p-4">
          <form onSubmit={saveHours}>
            <label className="form-label small fw-semibold">Working Days</label>
            <div className="d-flex flex-wrap gap-2 mb-4">
              {DAYS.map(d => (
                <button type="button" key={d} onClick={() => toggleDay(d)}
                  className={`btn btn-sm ${profile.working_days?.includes(d) ? 'btn-primary' : 'btn-outline-secondary'}`}>
                  {d.slice(0,3)}
                </button>
              ))}
            </div>
            <div className="row g-3 mb-3">
              <div className="col-6"><label className="form-label small fw-semibold">Start Time</label><input type="time" className="form-control" value={profile.working_hours?.start||'09:00'} onChange={e => setNested('working_hours','start',e.target.value)} /></div>
              <div className="col-6"><label className="form-label small fw-semibold">End Time</label><input type="time" className="form-control" value={profile.working_hours?.end||'17:00'} onChange={e => setNested('working_hours','end',e.target.value)} /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Break Start</label><input type="time" className="form-control" value={profile.break_time?.start||'13:00'} onChange={e => setNested('break_time','start',e.target.value)} /></div>
              <div className="col-6"><label className="form-label small fw-semibold">Break End</label><input type="time" className="form-control" value={profile.break_time?.end||'14:00'} onChange={e => setNested('break_time','end',e.target.value)} /></div>
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}Save Schedule
            </button>
          </form>
        </div>
      )}

      {/* Services Tab */}
      {activeTab === 'services' && (
        <div className="card p-4">
          <h6 className="fw-bold mb-3">Your Services</h6>
          <div className="row g-3 small mb-3">
            <div className="col-6"><strong>Specialty:</strong> {profile.specialty}</div>
            <div className="col-6"><strong>Duration:</strong> {profile.avg_duration_minutes} min</div>
            <div className="col-6"><strong>Fee:</strong> ₹{profile.consultation_fee}</div>
            <div className="col-6"><strong>Rating:</strong>  {profile.rating?.toFixed(1)||'–'} ({profile.total_ratings||0} reviews)</div>
            <div className="col-6"><strong>Approval Required:</strong> {profile.approval_required ? 'Yes' : 'No'}</div>
          </div>
          <div className="alert alert-info small">To update services, go to the Profile tab and save changes.</div>
        </div>
      )}
    </div>
  );
}
