import React, { useState, useEffect } from 'react';
import { managerAPI } from '../../api/api';
import { CheckCircle, XCircle, Clock, Users, MessageSquare, RefreshCw } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { PENDING: 'badge-pending', APPROVED: 'badge-approved', REJECTED: 'badge-rejected', CANCELLED: 'badge-cancelled' };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}

function ReviewModal({ leave, onClose, onReview }) {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async (approved) => {
    setLoading(true);
    await onReview(leave.id, { approved, comment });
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>Review Leave Request</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1rem', background: 'var(--color-bg-secondary)', borderRadius: '10px' }}>
            <div><span className="text-muted" style={{ fontSize: '0.8rem' }}>Employee</span><p style={{ fontWeight: 600, marginTop: '2px' }}>{leave.employee?.firstName} {leave.employee?.lastName}</p></div>
            <div><span className="text-muted" style={{ fontSize: '0.8rem' }}>Leave Type</span><p style={{ fontWeight: 600, marginTop: '2px' }}>{leave.leaveType?.name}</p></div>
            <div><span className="text-muted" style={{ fontSize: '0.8rem' }}>Dates</span><p style={{ fontWeight: 600, marginTop: '2px' }}>{leave.startDate} → {leave.endDate}</p></div>
            <div><span className="text-muted" style={{ fontSize: '0.8rem' }}>Days</span><p style={{ fontWeight: 700, color: 'var(--color-brand-primary)', marginTop: '2px' }}>{leave.totalDays} days</p></div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--color-bg-secondary)', borderRadius: '10px' }}>
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>Reason</span>
            <p style={{ marginTop: '4px', fontSize: '0.875rem' }}>{leave.reason}</p>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="manager-comment"><MessageSquare size={14} style={{ display: 'inline', marginRight: 4 }} /> Comment (optional)</label>
          <textarea id="manager-comment" className="form-control" rows={3} placeholder="Add a comment for the employee..." value={comment} onChange={e => setComment(e.target.value)} style={{ resize: 'vertical' }} />
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button id="approve-btn" className="btn btn-success" style={{ flex: 1 }} onClick={() => handle(true)} disabled={loading}>
            <CheckCircle size={16} /> Approve
          </button>
          <button id="reject-btn" className="btn btn-danger" style={{ flex: 1 }} onClick={() => handle(false)} disabled={loading}>
            <XCircle size={16} /> Reject
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ManagerDashboard() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [tab, setTab] = useState('PENDING');

  const load = async () => {
    setLoading(true);
    try {
      const res = await managerAPI.getAllLeaves();
      setLeaves(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleReview = async (id, dto) => {
    try {
      await managerAPI.reviewLeave(id, dto);
      setSelectedLeave(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to review leave');
    }
  };

  const pending = leaves.filter(l => l.status === 'PENDING');
  const all = leaves;
  const displayed = tab === 'PENDING' ? pending : all;

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manager Dashboard</h1>
          <p className="page-subtitle">Review and manage your team's leave requests</p>
        </div>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}><Users size={22} color="#6366f1" /></div><div><div className="stat-number">{leaves.length}</div><div className="stat-label">Total Requests</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}><Clock size={22} color="#f59e0b" /></div><div><div className="stat-number">{pending.length}</div><div className="stat-label">Pending Review</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}><CheckCircle size={22} color="#10b981" /></div><div><div className="stat-number">{leaves.filter(l=>l.status==='APPROVED').length}</div><div className="stat-label">Approved</div></div></div>
        <div className="stat-card"><div className="stat-icon" style={{ background: 'rgba(239,68,68,0.15)' }}><XCircle size={22} color="#ef4444" /></div><div><div className="stat-number">{leaves.filter(l=>l.status==='REJECTED').length}</div><div className="stat-label">Rejected</div></div></div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button id="tab-pending" className={`btn btn-sm ${tab === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('PENDING')}>Pending ({pending.length})</button>
        <button id="tab-all" className={`btn btn-sm ${tab === 'ALL' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('ALL')}>All Requests ({all.length})</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {displayed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <h3>No pending requests</h3>
            <p>All leave requests have been reviewed.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map(leave => (
                  <tr key={leave.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{leave.employee?.firstName} {leave.employee?.lastName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{leave.employee?.designation}</div>
                    </td>
                    <td>{leave.leaveType?.name}</td>
                    <td>{leave.startDate}</td>
                    <td>{leave.endDate}</td>
                    <td><span style={{ fontWeight: 600, color: 'var(--color-brand-primary)' }}>{leave.totalDays}</span></td>
                    <td>{leave.createdAt?.split('T')[0]}</td>
                    <td><StatusBadge status={leave.status} /></td>
                    <td>
                      {leave.status === 'PENDING' && (
                        <button
                          id={`review-leave-${leave.id}`}
                          className="btn btn-primary btn-sm"
                          onClick={() => setSelectedLeave(leave)}
                        >
                          Review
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

      {selectedLeave && (
        <ReviewModal
          leave={selectedLeave}
          onClose={() => setSelectedLeave(null)}
          onReview={handleReview}
        />
      )}
    </div>
  );
}
