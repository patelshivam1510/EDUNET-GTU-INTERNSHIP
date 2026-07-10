// src/components/Common/RegisterPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCalendarCheck } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm]     = useState({ name: '', email: '', password: '', confirm: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate     = useNavigate();

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match'); return;
    }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      toast.success('Account created! Welcome to BookEase!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 10 }}>
        <div className="glass-panel p-2">
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <div style={{ fontSize: 40 }} className="glow-orange"><FaCalendarCheck /></div>
              <h1 style={{ fontSize: 24, fontWeight: 700, margin: '8px 0 4px', color: 'transparent' }}>Create Account</h1>
              <p className="text-muted small">Join BookEase for free</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Full Name</label>
                <input type="text" name="name" className="form-control" placeholder="John Doe" value={form.name} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Email Address</label>
                <input type="email" name="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Phone (optional)</label>
                <input type="tel" name="phone" className="form-control" placeholder="+1 555 0123" value={form.phone} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Password</label>
                <input type="password" name="password" className="form-control" placeholder="Min 8 chars, 1 uppercase, 1 number" value={form.password} onChange={handleChange} required />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold small">Confirm Password</label>
                <input type="password" name="confirm" className="form-control" placeholder="Re-enter password" value={form.confirm} onChange={handleChange} required />
              </div>
              <button type="submit" className="btn-premium w-100 mt-2" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                {loading ? 'Creating Account…' : 'Create Account'}
              </button>
            </form>
            <hr className="my-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
            <div className="text-center small text-muted">
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none fw-semibold" style={{ color: '#FF6B00' }}>Sign in</Link>
            </div>
            <div className="text-center small text-muted mt-1">
              Are you a provider?{' '}
              <Link to="/register/provider" className="text-decoration-none fw-semibold" style={{ color: '#FF6B00' }}>Register as Provider</Link>
            </div>
          </div>
        </div>
        <div className="text-center mt-3">
          <Link to="/" className="text-decoration-none text-muted small">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
