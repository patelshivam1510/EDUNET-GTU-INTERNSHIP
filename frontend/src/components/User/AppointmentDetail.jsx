// src/components/User/AppointmentDetail.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppointmentService, FeedbackService } from '../../services/api';


export default function AppointmentDetail() {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const [apt,     setApt]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [reschedForm, setReschedForm] = useState({ show: false, date: '', time: '' });
  const [feedbackForm, setFeedbackForm] = useState({ show: false, rating: 5, comment: '' });
  const [waitTime, setWaitTime] = useState(null);

  useEffect(() => {
    AppointmentService.getOne(id).then(r => setApt(r.data.appointment)).catch(() => toast.error('Appointment not found')).finally(() => setLoading(false));
    AppointmentService.waitTime(id).then(r => setWaitTime(r.data.wait_time)).catch(() => {});
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await AppointmentService.cancel(id, {});
      toast.success('Appointment cancelled');
      setApt(p => ({ ...p, status: 'cancelled' }));
    } catch (err) { toast.error(err.response?.data?.error || 'Cancel failed'); }
  };

  const handleReschedule = async () => {
    try {
      const r = await AppointmentService.reschedule(id, { new_date: reschedForm.date, new_time: reschedForm.time });
      setApt(r.data.appointment);
      setReschedForm({ show: false, date: '', time: '' });
      toast.success('Rescheduled successfully');
    } catch (err) { toast.error(err.response?.data?.error || 'Reschedule failed'); }
  };

  const handleFeedback = async () => {
    try {
      await FeedbackService.submit({ appointment_id: id, provider_id: apt.provider_id, rating: feedbackForm.rating, comment: feedbackForm.comment });
      toast.success('Feedback submitted!');
      setFeedbackForm({ show: false, rating: 5, comment: '' });
    } catch (err) { toast.error(err.response?.data?.error || 'Feedback failed'); }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!apt) return <div className="text-center py-5 text-muted">Appointment not found</div>;

  const canCancel    = ['pending','confirmed','approved'].includes(apt.status);
  const canReschedule = canCancel;
  const canFeedback  = apt.status === 'completed';
  const statusColors = { pending: '#854d0e', confirmed: '#166534', approved: '#065f46', cancelled: '#991b1b', completed: '#1e40af', rejected: '#9d174d' };

  return (
    <div className="fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
      <button className="btn btn-sm btn-outline-secondary mb-3" onClick={() => navigate(-1)}>← Back</button>

      <div className="card mb-3">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h4 className="fw-bold mb-1">{apt.provider_name}</h4>
              <div className="text-muted small">{apt.service_type}</div>
            </div>
            <span className={`status-badge status-${apt.status}`}>{apt.status}</span>
          </div>

          <div className="row g-3 small mb-4">
            {[
              [' Date', apt.date], [' Time', apt.time],
              [' Duration', `${apt.duration_minutes || 30} min`],
              [' Fee', apt.consultation_fee > 0 ? `₹${apt.consultation_fee}` : 'Free'],
              [' Notes', apt.notes || '–'],
            ].map(([l, v]) => (
              <div key={l} className="col-6">
                <div className="text-muted" style={{ fontSize: 11 }}>{l}</div>
                <div className="fw-semibold">{v}</div>
              </div>
            ))}
          </div>

          {/* Waiting time */}
          {waitTime && apt.status !== 'completed' && apt.status !== 'cancelled' && (
            <div className="ai-panel mb-3">
              <div className="fw-semibold small mb-1"> Estimated Waiting Time</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#FF6B00' }}>{waitTime.estimated_waiting_minutes} min</div>
              <div className="text-muted small">{waitTime.message}</div>
              <div className="mt-2">
                <div className="d-flex justify-content-between small text-muted mb-1">
                  <span>Confidence</span>
                  <span>{Math.round((waitTime.confidence_score || 0) * 100)}%</span>
                </div>
                <div className="progress" style={{ height: 6 }}>
                  <div className="progress-bar bg-primary" style={{ width: `${(waitTime.confidence_score || 0) * 100}%` }} />
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="d-flex flex-wrap gap-2 mt-3">
            {canCancel    && <button className="btn btn-outline-danger btn-sm"   onClick={handleCancel}>Cancel Appointment</button>}
            {canReschedule && <button className="btn btn-outline-primary btn-sm" onClick={() => setReschedForm(p => ({ ...p, show: true }))}>Reschedule</button>}
            {canFeedback   && <button className="btn btn-outline-success btn-sm" onClick={() => setFeedbackForm(p => ({ ...p, show: true }))}>Leave Review</button>}
          </div>
        </div>
      </div>

      {/* Reschedule Modal */}
      {reschedForm.show && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,.4)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title">Reschedule Appointment</h5><button className="btn-close" onClick={() => setReschedForm({ show: false, date: '', time: '' })} /></div>
              <div className="modal-body">
                <div className="mb-3"><label className="form-label small fw-semibold">New Date</label><input type="date" className="form-control" min={new Date().toISOString().split('T')[0]} value={reschedForm.date} onChange={e => setReschedForm(p => ({ ...p, date: e.target.value }))} /></div>
                <div className="mb-3"><label className="form-label small fw-semibold">New Time (HH:MM)</label><input type="time" className="form-control" value={reschedForm.time} onChange={e => setReschedForm(p => ({ ...p, time: e.target.value }))} /></div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setReschedForm({ show: false, date: '', time: '' })}>Cancel</button>
                <button className="btn btn-primary" onClick={handleReschedule} disabled={!reschedForm.date || !reschedForm.time}>Reschedule</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackForm.show && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,.4)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title">Rate Your Experience</h5><button className="btn-close" onClick={() => setFeedbackForm({ show: false, rating: 5, comment: '' })} /></div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Rating</label>
                  <div className="d-flex gap-2">
                    {[1,2,3,4,5].map(r => (
                      <button key={r} type="button"
                        style={{ fontSize: 28, background: 'none', border: 'none', cursor: 'pointer', opacity: feedbackForm.rating >= r ? 1 : .3 }}
                        onClick={() => setFeedbackForm(p => ({ ...p, rating: r }))}></button>
                    ))}
                  </div>
                </div>
                <div><label className="form-label small fw-semibold">Comment</label><textarea className="form-control" rows={3} value={feedbackForm.comment} onChange={e => setFeedbackForm(p => ({ ...p, comment: e.target.value }))} /></div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setFeedbackForm({ show: false, rating: 5, comment: '' })}>Cancel</button>
                <button className="btn btn-success" onClick={handleFeedback}>Submit Review</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
