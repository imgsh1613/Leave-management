import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/api';
import { Users, Building2, Calendar, FileText, TrendingUp, Shield, Clock, CheckCircle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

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

export default function AdminDashboard() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [empRes, deptRes, leaveRes, holRes] = await Promise.all([
          adminAPI.getEmployees(),
          adminAPI.getDepartments(),
          adminAPI.getAllLeaves(),
          adminAPI.getHolidays(),
        ]);
        setEmployees(empRes.data);
        setDepartments(deptRes.data);
        setLeaves(leaveRes.data);
        setHolidays(holRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const pending = leaves.filter(l => l.status === 'PENDING').length;
  const approved = leaves.filter(l => l.status === 'APPROVED').length;
  const rejected = leaves.filter(l => l.status === 'REJECTED').length;

  const pieData = [
    { name: 'Approved', value: approved, color: '#10b981' },
    { name: 'Pending', value: pending, color: '#f59e0b' },
    { name: 'Rejected', value: rejected, color: '#ef4444' },
    { name: 'Cancelled', value: leaves.filter(l=>l.status==='CANCELLED').length, color: '#64748b' },
  ].filter(d => d.value > 0);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">System overview and management</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--color-success-bg)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px' }}>
          <Shield size={16} color="var(--color-success)" />
          <span style={{ fontSize: '0.875rem', color: 'var(--color-success)', fontWeight: 600 }}>Administrator Access</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <StatCard icon={Users} value={employees.length} label="Active Employees" color="#6366f1" bg="rgba(99,102,241,0.15)" />
        <StatCard icon={Building2} value={departments.length} label="Departments" color="#8b5cf6" bg="rgba(139,92,246,0.15)" />
        <StatCard icon={Clock} value={pending} label="Pending Leaves" color="#f59e0b" bg="rgba(245,158,11,0.15)" />
        <StatCard icon={Calendar} value={holidays.length} label="Holidays (Year)" color="#10b981" bg="rgba(16,185,129,0.15)" />
      </div>

      <div className="grid grid-2" style={{ marginBottom: '2rem' }}>
        {/* Leave Status Pie Chart */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Leave Requests Overview</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)' }} />
                <Legend formatter={(value) => <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><p>No leave data yet</p></div>
          )}
        </div>

        {/* Department breakdown */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Departments</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {departments.map(dept => {
              const count = employees.filter(e => e.department?.id === dept.id).length;
              const total = employees.length || 1;
              return (
                <div key={dept.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{dept.name}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{count} employees</span>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar" style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                </div>
              );
            })}
            {departments.length === 0 && <p className="text-muted">No departments yet</p>}
          </div>
        </div>
      </div>

      {/* Recent Pending Requests */}
      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} color="var(--color-warning)" /> Pending Leave Requests
        </h3>
        {leaves.filter(l => l.status === 'PENDING').length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✅</div>
            <h3>All caught up!</h3>
            <p>No pending leave requests at the moment.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Employee</th><th>Leave Type</th><th>Dates</th><th>Days</th><th>Applied On</th></tr>
              </thead>
              <tbody>
                {leaves.filter(l => l.status === 'PENDING').slice(0, 10).map(l => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{l.employee?.firstName} {l.employee?.lastName}</td>
                    <td>{l.leaveType?.name}</td>
                    <td>{l.startDate} → {l.endDate}</td>
                    <td><span className="badge badge-pending">{l.totalDays} days</span></td>
                    <td>{l.createdAt?.split('T')[0]}</td>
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
