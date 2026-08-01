import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/api';
import { Download, RefreshCw, Filter } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { PENDING: 'badge-pending', APPROVED: 'badge-approved', REJECTED: 'badge-rejected', CANCELLED: 'badge-cancelled' };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}

export default function AdminReports() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAllLeaves();
      setLeaves(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const statuses = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

  const filtered = leaves.filter(l => {
    const matchStatus = filter === 'ALL' || l.status === filter;
    const name = `${l.employee?.firstName} ${l.employee?.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || l.leaveType?.name?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Stats
  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'PENDING').length,
    approved: leaves.filter(l => l.status === 'APPROVED').length,
    rejected: leaves.filter(l => l.status === 'REJECTED').length,
    totalDays: leaves.filter(l => l.status === 'APPROVED').reduce((sum, l) => sum + (l.totalDays || 0), 0),
  };

  const exportCSV = () => {
    const headers = ['Employee', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Status', 'Reason', 'Comment', 'Applied On'];
    const rows = filtered.map(l => [
      `${l.employee?.firstName} ${l.employee?.lastName}`,
      l.leaveType?.name,
      l.startDate,
      l.endDate,
      l.totalDays,
      l.status,
      `"${(l.reason || '').replace(/"/g, '""')}"`,
      `"${(l.managerComment || '').replace(/"/g, '""')}"`,
      l.createdAt?.split('T')[0],
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `leave_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Reports</h1>
          <p className="page-subtitle">Organization-wide leave analytics and data export</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={load}><RefreshCw size={16} /> Refresh</button>
          <button id="export-csv-btn" className="btn btn-primary" onClick={exportCSV}><Download size={16} /> Export CSV</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Total Requests', value: stats.total, color: '#6366f1', bg: 'rgba(99,102,241,0.15)' },
          { label: 'Pending', value: stats.pending, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
          { label: 'Approved', value: stats.approved, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
          { label: 'Total Days Approved', value: stats.totalDays, color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div>
              <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {statuses.map(s => (
            <button key={s} id={`filter-${s.toLowerCase()}`} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(s)}>
              {s} ({s === 'ALL' ? leaves.length : leaves.filter(l => l.status === s).length})
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <Filter size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            id="report-search"
            className="form-control"
            type="text"
            placeholder="Search employee or leave type..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem', width: '260px' }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <h3>No records found</h3>
            <p>Try adjusting your filter or search.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Leave Type</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th>Manager Comment</th>
                  <th>Applied On</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l, i) => (
                  <tr key={l.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{l.employee?.firstName} {l.employee?.lastName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{l.employee?.employeeCode}</div>
                    </td>
                    <td style={{ color: 'var(--color-text-secondary)' }}>{l.employee?.department?.name || '—'}</td>
                    <td>{l.leaveType?.name}</td>
                    <td>{l.startDate}</td>
                    <td>{l.endDate}</td>
                    <td><span style={{ fontWeight: 700, color: 'var(--color-brand-primary)' }}>{l.totalDays}</span></td>
                    <td><StatusBadge status={l.status} /></td>
                    <td style={{ color: 'var(--color-text-muted)', fontStyle: l.managerComment ? 'normal' : 'italic', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={l.managerComment}>
                      {l.managerComment || '—'}
                    </td>
                    <td>{l.createdAt?.split('T')[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid var(--color-border)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              Showing {filtered.length} of {leaves.length} records
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
