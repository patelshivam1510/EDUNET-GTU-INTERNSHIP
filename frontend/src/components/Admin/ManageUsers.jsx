// src/components/Admin/ManageUsers.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { AdminService } from '../../services/api';

export default function ManageUsers() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [roleFilter, setRoleFilter] = useState('');

  const load = async (p = 1, rf = roleFilter) => {
    setLoading(true);
    try {
      const params = { page: p, per_page: 20 };
      if (rf) params.role = rf;
      const r = await AdminService.listUsers(params);
      setUsers(r.data.users || []);
      setTotal(r.data.total || 0);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(page, roleFilter); }, [page, roleFilter]);

  const handleToggleStatus = async (id) => {
    try {
      const r = await AdminService.toggleUserStatus(id);
      toast.success(`User ${r.data.active ? 'activated' : 'deactivated'}`);
      load(page, roleFilter);
    } catch { toast.error('Action failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await AdminService.deleteUser(id);
      toast.success('User deleted');
      load(page, roleFilter);
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="fade-in">
      {/* Filters */}
      <div className="d-flex gap-2 mb-3">
        {['', 'user', 'provider', 'admin'].map(r => (
          <button key={r} className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => { setRoleFilter(r); setPage(1); }}>
            {r ? r.charAt(0).toUpperCase() + r.slice(1) : `All (${total})`}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0" style={{ fontSize: 13 }}>
              <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 11 }}>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="fw-semibold">{u.name}</td>
                    <td className="text-muted">{u.email}</td>
                    <td><span className="badge bg-secondary" style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                    <td><span className={`badge ${u.active !== false ? 'bg-success' : 'bg-danger'}`}>{u.active !== false ? 'Active' : 'Inactive'}</span></td>
                    <td className="text-muted">{u.created_at?.slice(0, 10)}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button className="btn btn-xs btn-outline-warning" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleToggleStatus(u._id)}>
                          {u.active !== false ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className="btn btn-xs btn-outline-danger" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleDelete(u._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan={6} className="text-center text-muted py-4">No users found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="card-footer d-flex justify-content-between align-items-center small text-muted">
          <span>Showing {users.length} of {total}</span>
          <div className="d-flex gap-1">
            <button className="btn btn-xs btn-outline-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Prev</button>
            <span className="px-2">Page {page}</span>
            <button className="btn btn-xs btn-outline-secondary" disabled={users.length < 20} onClick={() => setPage(p => p + 1)} style={{ fontSize: 11, padding: '2px 8px' }}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
