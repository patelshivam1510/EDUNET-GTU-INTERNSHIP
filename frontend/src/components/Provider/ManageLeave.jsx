// src/components/Provider/ManageLeave.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { ProviderService } from '../../services/api';

export default function ManageLeave() {
  const [leaves,  setLeaves]  = useState([]);
  const [form,    setForm]    = useState({ date: '', reason: '', type: 'full' });
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    ProviderService.getLeaves().then(r => setLeaves(r.data.leaves || [])).finally(() => setLoading(false));
  }, []);

  const handleAdd = async e => {
    e.preventDefault();
    if (!form.date || !form.reason) { toast.error('Please fill all fields'); return; }
    setSaving(true);
    try {
      const r = await ProviderService.addLeave(form);
      toast.success(r.data.message);
      setLeaves(prev => [...prev, form]);
      setForm({ date: '', reason: '', type: 'full' });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
      {/* Add Leave */}
      <div className="card mb-4 p-4">
        <h5 className="fw-bold mb-4">Add Leave / Holiday</h5>
        <form onSubmit={handleAdd}>
          <div className="row g-3">
            <div className="col-md-4"><label className="form-label small fw-semibold">Date</label><input type="date" className="form-control" min={today} value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                <option value="full">Full Day</option>
                <option value="morning">Morning Only</option>
                <option value="afternoon">Afternoon Only</option>
              </select>
            </div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Reason</label><input className="form-control" placeholder="Personal / Holiday…" value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} required /></div>
          </div>
          <div className="alert alert-warning mt-3 small">
             Adding a leave will automatically cancel all appointments on that date. Patients will be notified.
          </div>
          <button type="submit" className="btn btn-danger w-100" disabled={saving}>
            {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}Add Leave & Cancel Appointments
          </button>
        </form>
      </div>

      {/* Existing Leaves */}
      <div className="card p-3">
        <h6 className="fw-bold mb-3">Scheduled Leaves</h6>
        {loading ? <div className="text-center py-3"><div className="spinner-border spinner-border-sm" /></div> : leaves.length === 0 ? (
          <div className="text-center text-muted py-4 small">No leaves scheduled</div>
        ) : (
          <table className="table table-sm small">
            <thead style={{ fontSize: 11 }}><tr><th>Date</th><th>Type</th><th>Reason</th></tr></thead>
            <tbody>
              {leaves.sort((a, b) => a.date.localeCompare(b.date)).map((l, i) => (
                <tr key={i} style={{ opacity: l.date < today ? .5 : 1 }}>
                  <td>{l.date}</td>
                  <td>{l.type || 'full'}</td>
                  <td>{l.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
