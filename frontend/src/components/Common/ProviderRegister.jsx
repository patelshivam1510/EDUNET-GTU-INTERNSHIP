// src/components/Common/ProviderRegister.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCalendarCheck } from 'react-icons/fa';
import { AuthService, CategoryService } from '../../services/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function ProviderRegister() {
  const [form, setForm]         = useState({
    name: '', email: '', password: '', confirm: '', phone: '',
    category_id: '', specialty: '', qualifications: '', experience_years: '',
    bio: '', address: '', location: '',
    consultation_fee: '', avg_duration_minutes: 30,
    working_days: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
    working_hours: { start: '09:00', end: '17:00' },
    break_time:    { start: '13:00', end: '14:00' },
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    CategoryService.list().then(r => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  const set = (name, value) => setForm(p => ({ ...p, [name]: value }));
  const handleChange = e => set(e.target.name, e.target.value);
  const toggleDay    = d => set('working_days', form.working_days.includes(d) ? form.working_days.filter(x => x !== d) : [...form.working_days, d]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await AuthService.registerProvider(form);
      localStorage.setItem('trustscan_token', res.data.token);
      localStorage.setItem('trustscan_user',  JSON.stringify(res.data.user));
      toast.success('Provider account created! Awaiting admin approval.');
      navigate('/provider');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '32px 16px', position: 'relative', zIndex: 10 }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div className="text-center mb-4">
          <div style={{ fontSize: 40 }} className="glow-orange"><FaCalendarCheck /></div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: '8px 0 4px', color: 'transparent' }}>Register as Provider</h1>
          <p className="text-muted small">Join BookEase and start accepting appointments</p>
        </div>

        <div className="glass-panel p-2">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              {/* Account Info */}
              <h6 className="fw-bold mb-3 text-muted text-uppercase" style={{ fontSize: 11, letterSpacing: 1 }}>Account Information</h6>
              <div className="row g-3 mb-4">
                <div className="col-md-6"><label className="form-label small fw-semibold">Full Name</label><input type="text" name="name" className="form-control" required value={form.name} onChange={handleChange} /></div>
                <div className="col-md-6"><label className="form-label small fw-semibold">Email</label><input type="email" name="email" className="form-control" required value={form.email} onChange={handleChange} /></div>
                <div className="col-md-6"><label className="form-label small fw-semibold">Password</label><input type="password" name="password" className="form-control" required value={form.password} onChange={handleChange} /></div>
                <div className="col-md-6"><label className="form-label small fw-semibold">Confirm Password</label><input type="password" name="confirm" className="form-control" required value={form.confirm} onChange={handleChange} /></div>
                <div className="col-md-6"><label className="form-label small fw-semibold">Phone</label><input type="tel" name="phone" className="form-control" value={form.phone} onChange={handleChange} /></div>
                <div className="col-md-6"><label className="form-label small fw-semibold">Category</label>
                  <select name="category_id" className="form-select" required value={form.category_id} onChange={handleChange}>
                    <option value="">Select category…</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Professional Info */}
              <h6 className="fw-bold mb-3 text-muted text-uppercase" style={{ fontSize: 11, letterSpacing: 1 }}>Professional Information</h6>
              <div className="row g-3 mb-4">
                <div className="col-md-6"><label className="form-label small fw-semibold">Specialty / Service</label><input type="text" name="specialty" className="form-control" required value={form.specialty} onChange={handleChange} /></div>
                <div className="col-md-6"><label className="form-label small fw-semibold">Qualifications</label><input type="text" name="qualifications" className="form-control" value={form.qualifications} onChange={handleChange} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">Experience (yrs)</label><input type="number" name="experience_years" className="form-control" value={form.experience_years} onChange={handleChange} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">Consultation Fee (₹)</label><input type="number" name="consultation_fee" className="form-control" value={form.consultation_fee} onChange={handleChange} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">Avg Duration (min)</label><input type="number" name="avg_duration_minutes" className="form-control" value={form.avg_duration_minutes} onChange={handleChange} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">Location</label><input type="text" name="location" className="form-control" value={form.location} onChange={handleChange} /></div>
                <div className="col-12"><label className="form-label small fw-semibold">Bio</label><textarea name="bio" className="form-control" rows={2} value={form.bio} onChange={handleChange} /></div>
              </div>

              {/* Schedule */}
              <h6 className="fw-bold mb-3 text-muted text-uppercase" style={{ fontSize: 11, letterSpacing: 1 }}>Schedule & Availability</h6>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Working Days</label>
                <div className="d-flex flex-wrap gap-2">
                  {DAYS.map(d => (
                    <button type="button" key={d} onClick={() => toggleDay(d)}
                      className={`btn btn-sm ${form.working_days.includes(d) ? 'btn-premium' : 'btn-premium-outline'}`}>
                      {d.slice(0,3)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="row g-3 mb-4">
                <div className="col-md-3"><label className="form-label small fw-semibold">Start Time</label><input type="time" className="form-control" value={form.working_hours.start} onChange={e => set('working_hours', { ...form.working_hours, start: e.target.value })} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">End Time</label><input type="time" className="form-control" value={form.working_hours.end} onChange={e => set('working_hours', { ...form.working_hours, end: e.target.value })} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">Break Start</label><input type="time" className="form-control" value={form.break_time.start} onChange={e => set('break_time', { ...form.break_time, start: e.target.value })} /></div>
                <div className="col-md-3"><label className="form-label small fw-semibold">Break End</label><input type="time" className="form-control" value={form.break_time.end} onChange={e => set('break_time', { ...form.break_time, end: e.target.value })} /></div>
              </div>

              <button type="submit" className="btn-premium w-100 mt-2" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                {loading ? 'Registering…' : 'Register as Provider'}
              </button>
            </form>
          </div>
        </div>
        <div className="text-center mt-3">
          <span className="text-muted small">Already have an account? </span>
          <Link to="/login" className="text-decoration-none small fw-semibold" style={{ color: '#FF6B00' }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
