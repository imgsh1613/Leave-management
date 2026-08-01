import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/api';
import { Building2, Plus, Edit2, Trash2 } from 'lucide-react';

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDepartments();
      setDepartments(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await adminAPI.createDepartment({ name, description });
      setName('');
      setDescription('');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create department');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await adminAPI.deleteDepartment(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete department');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Department Management</h1>
          <p className="page-subtitle">Configure organization departments</p>
        </div>
      </div>

      <div className="grid grid-3">
        {/* Create Form */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--color-text-primary)' }}>
            <Plus size={18} color="var(--color-brand-primary)" />
            Add Department
          </h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Department Name</label>
              <input
                className="form-control"
                required
                placeholder="e.g. Engineering"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Brief description..."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={isSubmitting}
            >
              Add Department
            </button>
          </form>
        </div>

        {/* List */}
        <div className="card" style={{ gridColumn: 'span 2', padding: 0 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1.5rem', borderBottom: '1px solid var(--color-border)', margin: 0 }}>
            <Building2 size={18} color="var(--color-text-secondary)" />
            Departments ({departments.length})
          </h3>
          {departments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🏢</div>
              <h3>No Departments Found</h3>
              <p>Add your first department using the form.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map(dept => (
                    <tr key={dept.id}>
                      <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{dept.name}</td>
                      <td style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{dept.description || '—'}</td>
                      <td>
                        <span className="badge badge-approved">Active</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-ghost btn-sm text-danger" onClick={() => handleDelete(dept.id)} title="Delete">
                          <Trash2 size={16} />
                        </button>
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
