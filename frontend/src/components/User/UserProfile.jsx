// src/components/User/UserProfile.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { AuthService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const [form,    setForm]    = useState({ name: '', phone: '', address: '', date_of_birth: '' });
  const [pwForm,  setPwForm]  = useState({ current_password: '', new_password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', date_of_birth: user.date_of_birth || '' });
  }, [user]);

  const handleProfileSave = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await AuthService.updateProfile(form);
      updateUser(r.data.user);
      toast.success('Profile updated');
    } catch (err) { toast.error(err.response?.data?.error || 'Update failed'); }
    finally { setLoading(false); }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await AuthService.changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      toast.success('Password changed successfully');
      setPwForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.error || 'Change failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
      <div className="card mb-3">
        <div className="card-body p-4 text-center">
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255, 107, 0, 0.1)', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, color: '#FF6B00' }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <h4 className="fw-bold mb-0">{user?.name}</h4>
          <div className="text-muted small">{user?.email}</div>
          <span className="badge bg-primary mt-1" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
        </div>
      </div>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item"><button className={`nav-link ${activeTab==='profile'?'active':''}`} onClick={() => setActiveTab('profile')}>Profile</button></li>
        <li className="nav-item"><button className={`nav-link ${activeTab==='password'?'active':''}`} onClick={() => setActiveTab('password')}>Password</button></li>
      </ul>

      {activeTab === 'profile' && (
        <div className="card p-4">
          <form onSubmit={handleProfileSave}>
            <div className="row g-3">
              <div className="col-md-6"><label className="form-label small fw-semibold">Full Name</label><input className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Date of Birth</label><input type="date" className="form-control" value={form.date_of_birth} onChange={e => setForm(p => ({ ...p, date_of_birth: e.target.value }))} /></div>
              <div className="col-md-6"><label className="form-label small fw-semibold">Address</label><input className="form-control" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} /></div>
            </div>
            <button type="submit" className="btn btn-primary mt-4 w-100" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}Save Changes
            </button>
          </form>
        </div>
      )}

      {activeTab === 'password' && (
        <div className="card p-4">
          <form onSubmit={handlePasswordChange}>
            <div className="mb-3"><label className="form-label small fw-semibold">Current Password</label><input type="password" className="form-control" value={pwForm.current_password} onChange={e => setPwForm(p => ({ ...p, current_password: e.target.value }))} required /></div>
            <div className="mb-3"><label className="form-label small fw-semibold">New Password</label><input type="password" className="form-control" value={pwForm.new_password} onChange={e => setPwForm(p => ({ ...p, new_password: e.target.value }))} required /></div>
            <div className="mb-4"><label className="form-label small fw-semibold">Confirm New Password</label><input type="password" className="form-control" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} required /></div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}Change Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
