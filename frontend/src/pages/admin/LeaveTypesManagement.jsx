import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/api';
import { Plus, Trash2, Edit2, CheckCircle, XCircle, FileText, RefreshCw } from 'lucide-react';

function ToggleBadge({ active }) {
  return <span className={`badge ${active ? 'badge-approved' : 'badge-rejected'}`}>{active ? 'Active' : 'Inactive'}</span>;
}

export default function LeaveTypesManagement() {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = add mode, or an existing object
  const [form, setForm] = useState({ name: '', description: '', defaultDays: 12, carryForward: false, active: true });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getLeaveTypes();
      setLeaveTypes(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name: '', description: '', defaultDays: 12, carryForward: false, active: true });
    setEditing(null);
    setError('');
  };

  const startEdit = (lt) => {
    setEditing(lt);
    setForm({ name: lt.name, description: lt.description || '', defaultDays: lt.defaultDays, carryForward: lt.carryForward, active: lt.active });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      if (editing) {
        await adminAPI.updateLeaveType(editing.id, form);
      } else {
        await adminAPI.createLeaveType(form);
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete leave type "${name}"? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteLeaveType(id);
      setLeaveTypes(prev => prev.filter(lt => lt.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Type Management</h1>
          <p className="page-subtitle">Configure leave types and their annual quotas</p>
        </div>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Form */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {editing ? <><Edit2 size={18} color="var(--color-brand-primary)" /> Edit Leave Type</> : <><Plus size={18} color="var(--color-brand-primary)" /> Add Leave Type</>}
          </h3>

          {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="lt-name">Leave Type Name</label>
              <input id="lt-name" className="form-control" type="text" placeholder="e.g. Casual Leave" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="lt-desc">Description</label>
              <textarea id="lt-desc" className="form-control" rows={2} placeholder="Brief description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="lt-days">Default Days Per Year</label>
              <input id="lt-days" className="form-control" type="number" min={1} max={365} value={form.defaultDays} onChange={e => setForm({ ...form, defaultDays: parseInt(e.target.value) || 1 })} required />
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={form.carryForward} onChange={e => setForm({ ...form, carryForward: e.target.checked })} />
                Allow Carry Forward
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
                Active
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button id="save-lt-btn" type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Add Leave Type'}
              </button>
              {editing && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        {/* Leave Types List */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} color="var(--color-brand-primary)" /> Leave Types ({leaveTypes.length})
            </h3>
          </div>
          {leaveTypes.length === 0 ? (
            <div className="empty-state"><p>No leave types configured yet</p></div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>Name</th><th>Days/Year</th><th>Carry Fwd</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {leaveTypes.map(lt => (
                    <tr key={lt.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{lt.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{lt.description}</div>
                      </td>
                      <td><span style={{ fontWeight: 700, color: 'var(--color-brand-primary)', fontSize: '1.1rem' }}>{lt.defaultDays}</span></td>
                      <td>{lt.carryForward ? <CheckCircle size={16} color="var(--color-success)" /> : <XCircle size={16} color="var(--color-text-muted)" />}</td>
                      <td><ToggleBadge active={lt.active} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button id={`edit-lt-${lt.id}`} className="btn btn-secondary btn-sm" onClick={() => startEdit(lt)}><Edit2 size={14} /></button>
                          <button id={`del-lt-${lt.id}`} className="btn btn-danger btn-sm" onClick={() => handleDelete(lt.id, lt.name)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
