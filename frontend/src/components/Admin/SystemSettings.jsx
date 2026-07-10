// src/components/Admin/SystemSettings.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { AdminService } from '../../services/api';

export default function SystemSettings() {
  const [settings, setSettings] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    AdminService.getSettings().then(r => setSettings(r.data.settings)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const set = (k, v) => setSettings(p => ({ ...p, [k]: v }));

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      await AdminService.updateSettings(settings);
      toast.success('Settings saved');
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!settings) return null;

  return (
    <div className="fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
      <form onSubmit={handleSave}>
        <div className="card p-4 mb-3">
          <h6 className="fw-bold mb-3 text-uppercase small text-muted" style={{ letterSpacing: 1 }}>General</h6>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label small fw-semibold">Site Name</label><input className="form-control" value={settings.site_name||''} onChange={e => set('site_name', e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Support Email</label><input type="email" className="form-control" value={settings.support_email||''} onChange={e => set('support_email', e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Max Advance Booking Days</label><input type="number" className="form-control" value={settings.max_advance_booking_days||60} onChange={e => set('max_advance_booking_days', +e.target.value)} /></div>
          </div>
        </div>

        <div className="card p-4 mb-4">
          <h6 className="fw-bold mb-3 text-uppercase small text-muted" style={{ letterSpacing: 1 }}>IBM Cloud Configuration</h6>
          <div className="alert alert-info small mb-3">
             Sensitive keys are managed via environment variables. Only non-sensitive settings are stored here.
          </div>
          <div className="row g-3">
            <div className="col-md-12"><label className="form-label small fw-semibold">watsonx Model ID</label>
              <select className="form-select" value={settings.watsonx_model_id||'ibm/granite-13b-instruct-v2'} onChange={e => set('watsonx_model_id', e.target.value)}>
                <option value="ibm/granite-13b-instruct-v2">granite-13b-instruct-v2</option>
                <option value="ibm/granite-3-8b-instruct">granite-3-8b-instruct</option>
                <option value="ibm/granite-20b-multilingual">granite-20b-multilingual</option>
              </select>
            </div>
            <div className="col-md-6"><label className="form-label small fw-semibold">AI Max Tokens</label><input type="number" className="form-control" value={settings.ai_max_tokens||600} onChange={e => set('ai_max_tokens', +e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">AI Temperature</label><input type="number" step="0.05" min="0" max="1" className="form-control" value={settings.ai_temperature||0.3} onChange={e => set('ai_temperature', +e.target.value)} /></div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={saving}>
          {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}
           Save Settings
        </button>
      </form>
    </div>
  );
}
