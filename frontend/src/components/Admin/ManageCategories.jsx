// src/components/Admin/ManageCategories.js
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { AdminService } from '../../services/api';

const EMPTY = { name: '', description: '', icon: '', color: '#3b82f6' };

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editing,  setEditing]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);

  const load = () => AdminService.listCategories().then(r => setCategories(r.data.categories || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) {
        await AdminService.updateCategory(editing, form);
        toast.success('Category updated');
      } else {
        await AdminService.createCategory(form);
        toast.success('Category created');
      }
      setForm(EMPTY); setEditing(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleEdit = cat => { setForm({ name: cat.name, description: cat.description||'', icon: cat.icon||'', color: cat.color||'#3b82f6' }); setEditing(cat._id); };
  const handleDelete = async id => {
    if (!window.confirm('Delete this category?')) return;
    try { await AdminService.deleteCategory(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="fade-in">
      <div className="row g-4">
        {/* Form */}
        <div className="col-lg-4">
          <div className="card p-4">
            <h6 className="fw-bold mb-3">{editing ? 'Edit Category' : 'New Category'}</h6>
            <form onSubmit={handleSave}>
              <div className="mb-3"><label className="form-label small fw-semibold">Name</label><input className="form-control" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div className="mb-3"><label className="form-label small fw-semibold">Description</label><input className="form-control" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></div>
              <div className="mb-3"><label className="form-label small fw-semibold">Icon (emoji)</label><input className="form-control" value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))} /></div>
              <div className="mb-3"><label className="form-label small fw-semibold">Color</label><input type="color" className="form-control form-control-color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} /></div>
              <div className="d-flex gap-2">
                {editing && <button type="button" className="btn btn-outline-secondary flex-fill" onClick={() => { setForm(EMPTY); setEditing(null); }}>Cancel</button>}
                <button type="submit" className="btn btn-primary flex-fill" disabled={saving}>{saving ? '…' : editing ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>

        {/* List */}
        <div className="col-lg-8">
          <div className="card">
            {loading ? <div className="text-center py-5"><div className="spinner-border text-primary" /></div> : (
              <div className="table-responsive">
                <table className="table table-hover mb-0" style={{ fontSize: 13 }}>
                  <thead style={{ background: 'rgba(255,255,255,0.03)', fontSize: 11 }}>
                    <tr><th>Category</th><th>Description</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {categories.map(c => (
                      <tr key={c._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span style={{ fontSize: 20, width: 28 }}>{c.icon}</span>
                            <span className="fw-semibold">{c.name}</span>
                          </div>
                        </td>
                        <td className="text-muted small">{c.description?.slice(0,50) || '–'}</td>
                        <td><span className={`badge ${c.active !== false ? 'bg-success' : 'bg-secondary'}`}>{c.active !== false ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-xs btn-outline-primary" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleEdit(c)}>Edit</button>
                            <button className="btn btn-xs btn-outline-danger"  style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => handleDelete(c._id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {categories.length === 0 && <tr><td colSpan={4} className="text-center text-muted py-4">No categories yet. Use "Seed Default Data" from the dashboard.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
