import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../api/api';
import { Trash2, AlertCircle, RefreshCw } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { PENDING: 'badge-pending', APPROVED: 'badge-approved', REJECTED: 'badge-rejected', CANCELLED: 'badge-cancelled' };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}

export default function LeaveHistory() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelError, setCancelError] = useState('');
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    setLoading(true);
    try {
      const res = await employeeAPI.getLeaves();
      setLeaves(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    setCancelError('');
    try {
      await employeeAPI.cancelLeave(id);
      setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: 'CANCELLED' } : l));
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Failed to cancel leave');
    }
  };

  const filtered = filter === 'ALL' ? leaves : leaves.filter(l => l.status === filter);

  const filterBtns = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Leaves</h1>
          <p className="page-subtitle">View and manage your leave requests</p>
        </div>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </div>

      {cancelError && <div className="alert alert-error"><AlertCircle size={16} /><span>{cancelError}</span></div>}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {filterBtns.map(f => (
          <button
            key={f}
            id={`filter-${f.toLowerCase()}`}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f)}
          >
            {f} {f === 'ALL' ? `(${leaves.length})` : `(${leaves.filter(l => l.status === f).length})`}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No leave requests found</h3>
            <p>No {filter !== 'ALL' ? filter.toLowerCase() : ''} leave requests</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Comment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((leave, i) => (
                  <tr key={leave.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>{leave.leaveType?.name}</td>
                    <td>{leave.startDate}</td>
                    <td>{leave.endDate}</td>
                    <td><span style={{ fontWeight: 600, color: 'var(--color-brand-primary)' }}>{leave.totalDays}</span></td>
                    <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>{leave.reason}</td>
                    <td><StatusBadge status={leave.status} /></td>
                    <td style={{ color: 'var(--color-text-muted)', fontStyle: leave.managerComment ? 'normal' : 'italic' }}>
                      {leave.managerComment || '—'}
                    </td>
                    <td>
                      {leave.status === 'PENDING' && (
                        <button
                          id={`cancel-leave-${leave.id}`}
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(leave.id)}
                        >
                          <Trash2 size={14} /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
