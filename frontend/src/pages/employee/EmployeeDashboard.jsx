import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../api/api';
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function StatCard({ icon: Icon, value, label, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div className="stat-number">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    PENDING: 'badge-pending', APPROVED: 'badge-approved',
    REJECTED: 'badge-rejected', CANCELLED: 'badge-cancelled',
  };
  return <span className={`badge ${map[status] || ''}`}>{status}</span>;
}

export default function EmployeeDashboard() {
  const [leaves, setLeaves] = useState([]);
  const [balance, setBalance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [leavesRes, balRes] = await Promise.all([
          employeeAPI.getLeaves(),
          employeeAPI.getBalance(),
        ]);
        setLeaves(leavesRes.data);
        setBalance(balRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'PENDING').length,
    approved: leaves.filter(l => l.status === 'APPROVED').length,
    rejected: leaves.filter(l => l.status === 'REJECTED').length,
  };

  const chartData = balance.map(b => ({
    name: b.leaveType?.name?.replace(' Leave', '') || 'Unknown',
    used: b.usedDays,
    remaining: b.totalDays - b.usedDays,
    total: b.totalDays,
  }));

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Dashboard</h1>
          <p className="page-subtitle">Track your leaves and manage requests</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <StatCard icon={Calendar} value={stats.total} label="Total Requests" color="#6366f1" bg="rgba(99,102,241,0.15)" />
        <StatCard icon={Clock} value={stats.pending} label="Pending" color="#f59e0b" bg="rgba(245,158,11,0.15)" />
        <StatCard icon={CheckCircle} value={stats.approved} label="Approved" color="#10b981" bg="rgba(16,185,129,0.15)" />
        <StatCard icon={XCircle} value={stats.rejected} label="Rejected" color="#ef4444" bg="rgba(239,68,68,0.15)" />
      </div>

      <div className="grid grid-2" style={{ marginBottom: '2rem' }}>
        {/* Leave Balance Chart */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} color="var(--color-brand-primary)" /> Leave Balance
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)' }} />
                <Bar dataKey="used" name="Used" stackId="a" fill="#6366f1" radius={[0,0,4,4]} />
                <Bar dataKey="remaining" name="Remaining" stackId="a" fill="rgba(99,102,241,0.2)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><p>No balance data</p></div>
          )}
        </div>

        {/* Balance Cards */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Leave Quotas</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {balance.map(b => {
              const used = b.usedDays || 0;
              const total = b.totalDays || 1;
              const pct = Math.min((used / total) * 100, 100);
              return (
                <div key={b.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{b.leaveType?.name}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{used} / {total} days</span>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar" style={{ width: `${pct}%`, background: pct > 80 ? 'var(--color-danger)' : 'var(--color-brand-gradient)' }} />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                    {total - used} days remaining
                  </div>
                </div>
              );
            })}
            {balance.length === 0 && <p className="text-muted">No leave types configured</p>}
          </div>
        </div>
      </div>

      {/* Recent Leaves */}
      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} color="var(--color-brand-primary)" /> Recent Leave Requests
        </h3>
        {leaves.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No leave requests yet</h3>
            <p>Apply for your first leave from the Apply Leave page.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th>Applied On</th>
                </tr>
              </thead>
              <tbody>
                {leaves.slice(0, 8).map(leave => (
                  <tr key={leave.id}>
                    <td style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>{leave.leaveType?.name}</td>
                    <td>{leave.startDate}</td>
                    <td>{leave.endDate}</td>
                    <td>{leave.totalDays}</td>
                    <td><StatusBadge status={leave.status} /></td>
                    <td>{leave.createdAt?.split('T')[0]}</td>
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
