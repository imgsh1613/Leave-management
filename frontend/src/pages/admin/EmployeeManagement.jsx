import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/api';
import { UserMinus, UserCheck, RefreshCw, Search } from 'lucide-react';

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getEmployees();
      setEmployees(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate employee ${name}?`)) return;
    try {
      await adminAPI.deactivateEmployee(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate');
    }
  };

  const filtered = employees.filter(e =>
    `${e.firstName} ${e.lastName} ${e.employeeCode} ${e.designation}`.toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Management</h1>
          <p className="page-subtitle">Manage all employees in the organization</p>
        </div>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.5rem', maxWidth: '400px' }}>
        <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
        <input
          id="employee-search"
          className="form-control"
          type="text"
          placeholder="Search by name, code, or designation..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ paddingLeft: '2.75rem' }}
        />
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee Code</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Manager</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(emp => (
                <tr key={emp.id}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--color-brand-primary)', fontWeight: 600 }}>{emp.employeeCode}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{emp.firstName} {emp.lastName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{emp.user?.email}</div>
                  </td>
                  <td>{emp.designation}</td>
                  <td>{emp.department?.name || <span className="text-muted">—</span>}</td>
                  <td>{emp.manager ? `${emp.manager.firstName} ${emp.manager.lastName}` : <span className="text-muted">—</span>}</td>
                  <td>{emp.joiningDate}</td>
                  <td>
                    <span className={`badge ${emp.active ? 'badge-approved' : 'badge-rejected'}`}>
                      {emp.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {emp.active && (
                      <button
                        id={`deactivate-${emp.id}`}
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeactivate(emp.id, `${emp.firstName} ${emp.lastName}`)}
                      >
                        <UserMinus size={14} /> Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>No employees found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
