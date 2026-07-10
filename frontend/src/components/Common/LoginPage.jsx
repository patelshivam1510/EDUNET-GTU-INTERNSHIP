// src/components/Common/LoginPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCalendarCheck } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'admin')    navigate('/admin');
      else if (data.user.role === 'provider') navigate('/provider');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 10 }}>
        <div className="glass-panel p-2">
          <div className="card-body p-4 p-md-5">
            {/* Logo */}
            <div className="text-center mb-4">
              <div style={{ fontSize: 40 }} className="glow-orange"><FaCalendarCheck /></div>
              <h1 style={{ fontSize: 24, fontWeight: 700, margin: '8px 0 4px', color: 'transparent' }}>BookEase</h1>
              <p className="text-muted small">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Email Address</label>
                <input
                  type="email" name="email" className="form-control"
                  placeholder="you@example.com"
                  value={form.email} onChange={handleChange} required
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold small">Password</label>
                <input
                  type="password" name="password" className="form-control"
                  placeholder="Enter your password"
                  value={form.password} onChange={handleChange} required
                />
              </div>
              <button type="submit" className="btn-premium w-100 mt-2" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            {/* Demo credentials */}
            <div className="mt-4 p-3 rounded" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 12 }}>
              <div className="fw-semibold mb-1" style={{ color: '#e0e0e0' }}>Demo Credentials</div>
              <div style={{ color: '#888' }}> User: user@demo.com / Demo@1234</div>
              <div style={{ color: '#888' }}> Provider: provider@demo.com / Demo@1234</div>
              <div style={{ color: '#888' }}> Admin: admin@demo.com / Demo@1234</div>
            </div>

            <hr className="my-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
            <div className="text-center small text-muted">
              Don't have an account?{' '}
              <Link to="/register" className="text-decoration-none fw-semibold" style={{ color: '#FF6B00' }}>Create one</Link>
            </div>
            <div className="text-center small text-muted mt-1">
              Are you a provider?{' '}
              <Link to="/register/provider" className="text-decoration-none fw-semibold" style={{ color: '#FF6B00' }}>Register here</Link>
            </div>
          </div>
        </div>
        <div className="text-center mt-3 text-muted small">
          <Link to="/" className="text-decoration-none text-muted">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
