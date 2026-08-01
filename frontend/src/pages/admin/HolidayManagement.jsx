import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/api';
import { Plus, Trash2, CalendarDays } from 'lucide-react';

export default function HolidayManagement() {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', date: '', description: '', type: 'PUBLIC' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getHolidays();
      setHolidays(res.data.sort((a, b) => new Date(a.date) - new Date(b.date)));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      await adminAPI.createHoliday(form);
      setForm({ name: '', date: '', description: '', type: 'PUBLIC' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add holiday');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete holiday "${name}"?`)) return;
    try {
      await adminAPI.deleteHoliday(id);
      setHolidays(prev => prev.filter(h => h.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const typeColors = { PUBLIC: 'badge-approved', RESTRICTED: 'badge-warning', OPTIONAL: 'badge-info' };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Holiday Management</h1>
          <p className="page-subtitle">Manage public and restricted holidays</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Add Holiday Form */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={20} color="var(--color-brand-primary)" /> Add Holiday
          </h3>

          {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label className="form-label" htmlFor="holiday-name">Holiday Name</label>
              <input id="holiday-name" className="form-control" type="text" placeholder="e.g. Republic Day" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="holiday-date">Date</label>
              <input id="holiday-date" className="form-control" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="holiday-type">Type</label>
              <select id="holiday-type" className="form-control" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="PUBLIC">Public Holiday</option>
                <option value="RESTRICTED">Restricted Holiday</option>
                <option value="OPTIONAL">Optional Holiday</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="holiday-desc">Description (Optional)</label>
              <input id="holiday-desc" className="form-control" type="text" placeholder="Brief description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <button id="add-holiday-btn" type="submit" className="btn btn-primary btn-full" disabled={saving}>
              <Plus size={16} /> {saving ? 'Adding...' : 'Add Holiday'}
            </button>
          </form>
        </div>

        {/* Holidays List */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarDays size={20} color="var(--color-brand-primary)" /> Holidays ({holidays.length})
            </h3>
          </div>
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {holidays.length === 0 ? (
              <div className="empty-state"><p>No holidays added yet</p></div>
            ) : (
              holidays.map(h => (
                <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}>
                  <div style={{ width: '50px', height: '50px', background: 'var(--color-bg-secondary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 700, color: 'var(--color-brand-primary)', fontSize: '0.8rem', textAlign: 'center' }}>
                    {new Date(h.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{h.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{h.description || h.type}</div>
                  </div>
                  <span className={`badge ${typeColors[h.type] || 'badge-info'}`}>{h.type}</span>
                  <button id={`del-holiday-${h.id}`} className="btn btn-ghost btn-sm" onClick={() => handleDelete(h.id, h.name)} style={{ color: 'var(--color-danger)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
