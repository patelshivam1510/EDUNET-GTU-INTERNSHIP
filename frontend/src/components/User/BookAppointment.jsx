// src/components/User/BookAppointment.js
// Full Booking Wizard: Select Provider → Select Date → AI Slot Recommendation → Confirm
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { AppointmentService, ProviderService, CategoryService, AIService } from '../../services/api';


const STEPS = ['Provider', 'Date & Slot', 'AI Recommend', 'Confirm'];

export default function BookAppointment() {
  const [step,        setStep]        = useState(0);
  const [categories,  setCategories]  = useState([]);
  const [providers,   setProviders]   = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [selectedDate,     setSelectedDate]      = useState('');
  const [slots,        setSlots]       = useState([]);
  const [selectedSlot, setSelectedSlot]= useState(null);
  const [aiRec,        setAiRec]       = useState(null);
  const [serviceType,  setServiceType] = useState('');
  const [notes,        setNotes]       = useState('');
  const [urgency,      setUrgency]     = useState('normal');
  const [loading,      setLoading]     = useState(false);
  const [aiLoading,    setAiLoading]   = useState(false);
  const [booked,       setBooked]      = useState(null);
  const [serviceOptions, setServiceOptions] = useState([]);

  useEffect(() => {
    CategoryService.list().then(r => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedCat) {
      setLoading(true);
      ProviderService.list({ category: selectedCat }).then(r => setProviders(r.data.providers || [])).finally(() => setLoading(false));
    }
  }, [selectedCat]);

  useEffect(() => {
    if (selectedProvider && selectedDate) loadSlots();
    
    // Load category options if provider changes
    if (selectedProvider) {
      const catObj = categories.find(c => c._id === selectedProvider.category_id);
      const catName = catObj ? catObj.name : selectedProvider.category;
      if (catName) {
        CategoryService.getOptions(catName).then(r => {
          setServiceOptions(r.data.options || []);
          if (r.data.options?.length > 0) {
            setServiceType(r.data.options[0]); // auto-select first
          } else {
            setServiceType('');
          }
        }).catch(() => setServiceOptions([]));
      }
    }
  }, [selectedProvider, selectedDate, categories]);

  const loadSlots = async () => {
    setLoading(true);
    setSlots([]);
    setAiRec(null);
    try {
      const r = await AppointmentService.getSlots(selectedProvider._id, selectedDate);
      setSlots(r.data.slots || []);
    } catch { toast.error('Failed to load slots'); }
    finally { setLoading(false); }
  };

  const getAIRecommendation = async () => {
    setAiLoading(true);
    try {
      const r = await AIService.recommendSlot({
        provider_id: selectedProvider._id,
        date: selectedDate,
        preferences: { preferred_time: '', urgency, notes },
      });
      setAiRec(r.data.recommendation);
      if (r.data.recommendation?.recommended_slot) {
        const rec = r.data.recommendation.recommended_slot;
        const match = slots.find(s => s.time === rec.time || s.slot_id === rec.slot_id);
        if (match) setSelectedSlot(match);
      }
    } catch { toast.error('AI recommendation failed'); }
    finally { setAiLoading(false); }
  };

  const handleBook = async () => {
    if (!selectedSlot || !serviceType.trim()) { toast.error('Please select a slot and service type'); return; }
    setLoading(true);
    try {
      const r = await AppointmentService.book({
        provider_id:  selectedProvider._id,
        date:         selectedDate,
        time:         selectedSlot.time,
        service_type: serviceType,
        notes,
        urgency,
      });
      setBooked(r.data);
      setStep(4);
      toast.success('Appointment booked successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed');
    } finally { setLoading(false); }
  };

  const minDate = new Date().toISOString().split('T')[0];

  // ─── Step 4: Success ──────────────────────────────────────────────
  if (step === 4 && booked) {
    const apt = booked.appointment;
    return (
      <div className="fade-in" style={{ maxWidth: 560, margin: '0 auto' }}>
        <div className="card text-center p-4">
          <div style={{ fontSize: 52 }}></div>
          <h3 className="mt-3 fw-bold">Appointment Confirmed!</h3>
          {booked.ai_summary && <p className="text-muted small ai-reasoning mt-2">{booked.ai_summary}</p>}
          <div className="table-responsive mt-3">
            <table className="table table-sm text-start">
              <tbody style={{ fontSize: 13 }}>
                <tr><td className="text-muted fw-semibold">Provider</td><td>{apt.provider_name}</td></tr>
                <tr><td className="text-muted fw-semibold">Date</td><td>{apt.date}</td></tr>
                <tr><td className="text-muted fw-semibold">Time</td><td>{apt.time}</td></tr>
                <tr><td className="text-muted fw-semibold">Service</td><td>{apt.service_type}</td></tr>
                <tr><td className="text-muted fw-semibold">Status</td><td><span className={`status-badge status-${apt.status}`}>{apt.status}</span></td></tr>
              </tbody>
            </table>
          </div>
          {booked.wait_prediction && (
            <div className="ai-panel mt-3 text-start">
              <div className="fw-semibold small mb-1"> Estimated Waiting Time</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#FF6B00' }}>{booked.wait_prediction.estimated_waiting_minutes} min</div>
              <div className="text-muted small">{booked.wait_prediction.message}</div>
            </div>
          )}
          <div className="d-flex gap-2 mt-3 justify-content-center">
            <a href="/dashboard/appointments" className="btn btn-primary btn-sm">View Appointments</a>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => { setStep(0); setBooked(null); setSelectedProvider(null); setSelectedSlot(null); setAiRec(null); }}>Book Another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: 720, margin: '0 auto' }}>
      {/* Step indicator */}
      <div className="booking-wizard mb-4">
        <div className="step-indicator">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`step-dot ${i < step ? 'done' : i === step ? 'active' : ''}`}>{i < step ? '✓' : i + 1}</div>
              {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>
        <div className="d-flex justify-content-between" style={{ fontSize: 11, color: 'var(--muted)' }}>
          {STEPS.map(s => <span key={s} style={{ flex: 1, textAlign: 'center' }}>{s}</span>)}
        </div>
      </div>

      {/* ── Step 0: Select Provider ─── */}
      {step === 0 && (
        <div className="card p-4">
          <h5 className="fw-bold mb-4">Select a Provider</h5>
          <div className="mb-3">
            <label className="form-label fw-semibold small">Category</label>
            <select className="form-select" value={selectedCat} onChange={e => { setSelectedCat(e.target.value); setSelectedProvider(null); }}>
              <option value="">All categories</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          {loading ? <div className="text-center py-4"><div className="spinner-border text-primary spinner-border-sm" /></div> : (
            <div className="row g-3">
              {providers.map(p => (
                <div key={p._id} className="col-md-6">
                  <div
                    className="card p-3 cursor-pointer"
                    style={{ cursor: 'pointer', borderColor: selectedProvider?._id === p._id ? '#FF6B00' : 'var(--border)', background: selectedProvider?._id === p._id ? 'rgba(255, 107, 0, 0.1)' : 'transparent' }}
                    onClick={() => setSelectedProvider(p)}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255, 107, 0, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                        {p.symbol || p.specialty?.charAt(0) || ''}
                      </div>
                      <div>
                        <div className="fw-semibold" style={{ fontSize: 14 }}>{p.name}</div>
                        <div className="text-muted small">{p.specialty}</div>
                        <div style={{ fontSize: 11 }}> {p.rating?.toFixed(1) || '–'} · {p.location || 'Location N/A'}</div>
                      </div>
                    </div>
                    {p.consultation_fee > 0 && <div className="text-muted small mt-2">₹{p.consultation_fee} · {p.avg_duration_minutes} min</div>}
                  </div>
                </div>
              ))}
              {providers.length === 0 && !loading && (
                <div className="col-12 text-center text-muted py-4">
                  No providers found for this category. <span className="text-primary" style={{ cursor: 'pointer' }} onClick={() => setSelectedCat('')}>Clear filter</span>
                </div>
              )}
            </div>
          )}
          <button className="btn btn-primary mt-4 w-100" disabled={!selectedProvider} onClick={() => setStep(1)}>
            Continue with {selectedProvider?.name || '…'} →
          </button>
        </div>
      )}

      {/* ── Step 1: Date & Slot ─── */}
      {step === 1 && (
        <div className="card p-4">
          <h5 className="fw-bold mb-4">Choose Date & Time Slot</h5>
          <div className="mb-4">
            <label className="form-label fw-semibold small">Appointment Date</label>
            <input type="date" className="form-control" min={minDate} value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)} />
            {selectedProvider?.working_days && (
              <div className="text-muted small mt-1">
                Available: {selectedProvider.working_days.join(', ')}
              </div>
            )}
          </div>
          {loading && <div className="text-center py-3"><div className="spinner-border text-primary spinner-border-sm" /></div>}
          {slots.length > 0 && (
            <>
              <label className="form-label fw-semibold small">Available Slots ({slots.length} slots)</label>
              <div className="slot-grid mb-4">
                {slots.map(s => (
                  <button key={s.slot_id} onClick={() => setSelectedSlot(s)}
                    className={`slot-btn ${selectedSlot?.slot_id === s.slot_id ? 'selected' : ''}`}>
                    {s.time}
                  </button>
                ))}
              </div>
            </>
          )}
          {selectedDate && slots.length === 0 && !loading && (
            <div className="text-center text-muted py-3 small">No available slots for this date</div>
          )}
          <div className="d-flex gap-2 mt-2">
            <button className="btn btn-outline-secondary" onClick={() => setStep(0)}>← Back</button>
            <button className="btn btn-primary flex-fill" disabled={!selectedSlot} onClick={() => setStep(2)}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 2: AI Recommendation ─── */}
      {step === 2 && (
        <div className="card p-4">
          <h5 className="fw-bold mb-4"> AI Slot Recommendation</h5>
          <div className="mb-3">
            <label className="form-label fw-semibold small">Urgency Level</label>
            <select className="form-select" value={urgency} onChange={e => setUrgency(e.target.value)}>
              <option value="normal">Normal</option>
              <option value="urgent">Urgent</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold small">Notes for AI (optional)</label>
            <input type="text" className="form-control" placeholder="e.g., prefer morning slots" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <button className="btn btn-primary w-100 mb-4" onClick={getAIRecommendation} disabled={aiLoading || !selectedDate}>
            {aiLoading ? <><span className="spinner-border spinner-border-sm me-2" />Getting AI Recommendation…</> : ' Get AI Recommendation'}
          </button>

          {aiRec && (
            <div className="ai-panel mb-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span style={{ fontSize: 24 }}></span>
                <span className="fw-bold">AI Recommendation</span>
                {aiRec.confidence_score && (
                  <span className="ms-auto badge" style={{ background: '#d1fae5', color: '#065f46' }}>
                    {Math.round(aiRec.confidence_score * 100)}% confidence
                  </span>
                )}
              </div>
              {aiRec.recommended_slot && (
                <div className="mb-2">
                  <span className="fw-semibold">Recommended:</span>{' '}
                  <span className="badge bg-primary fs-6 px-3 py-2 ms-1">{aiRec.recommended_slot.time}</span>
                </div>
              )}
              {aiRec.reasoning && <div className="ai-reasoning mt-2">{aiRec.reasoning}</div>}
              {aiRec.estimated_waiting_time_minutes != null && (
                <div className="mt-2 text-muted small"> Estimated wait: <strong>{aiRec.estimated_waiting_time_minutes} min</strong></div>
              )}
              {aiRec.alternatives?.length > 0 && (
                <div className="mt-2">
                  <div className="text-muted small fw-semibold mb-1">Alternative Slots:</div>
                  <div className="d-flex gap-2 flex-wrap">
                    {aiRec.alternatives.map((a, i) => (
                      <button key={i} className="slot-btn" onClick={() => {
                        const match = slots.find(s => s.time === a.time);
                        if (match) setSelectedSlot(match);
                      }}>{a.time}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-primary flex-fill" disabled={!selectedSlot} onClick={() => setStep(3)}>
              Continue with {selectedSlot?.time} →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: Confirm ─── */}
      {step === 3 && (
        <div className="card p-4">
          <h5 className="fw-bold mb-4">Confirm Appointment</h5>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Service Type</label>
            {serviceOptions.length > 0 ? (
              <select className="form-select" value={serviceType} onChange={e => setServiceType(e.target.value)} required>
                {serviceOptions.map((opt, idx) => (
                  <option key={idx} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input type="text" className="form-control" placeholder="e.g., General Consultation, Haircut…" value={serviceType} onChange={e => setServiceType(e.target.value)} required />
            )}
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold small">Additional Notes</label>
            <textarea className="form-control" rows={2} placeholder="Any special requirements or symptoms…" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          {/* Summary */}
          <div className="card mb-4" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <div className="card-body p-3">
              <h6 className="fw-bold mb-3 small text-muted text-uppercase" style={{ letterSpacing: 1 }}>Booking Summary</h6>
              <div className="row g-2 small">
                <div className="col-6 text-muted">Provider</div>  <div className="col-6 fw-semibold">{selectedProvider?.name}</div>
                <div className="col-6 text-muted">Date</div>        <div className="col-6">{selectedDate}</div>
                <div className="col-6 text-muted">Time</div>        <div className="col-6">{selectedSlot?.time}</div>
                <div className="col-6 text-muted">Duration</div>    <div className="col-6">{selectedProvider?.avg_duration_minutes} min</div>
                {selectedProvider?.consultation_fee > 0 && <>
                  <div className="col-6 text-muted">Fee</div>
                  <div className="col-6">₹{selectedProvider.consultation_fee}</div>
                </>}
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => setStep(2)}>← Back</button>
            <button className="btn btn-success flex-fill" disabled={loading || !serviceType} onClick={handleBook}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2" />Booking…</> : ' Confirm Appointment'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
