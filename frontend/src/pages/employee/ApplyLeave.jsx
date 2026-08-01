import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../api/api';
import { Send, AlertCircle, CheckCircle, Calendar, Info } from 'lucide-react';

export default function ApplyLeave() {
  const [form, setForm] = useState({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [balance, setBalance] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedBalance, setSelectedBalance] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [ltRes, balRes] = await Promise.all([
          employeeAPI.getLeaveTypes(),
          employeeAPI.getBalance(),
        ]);
        setLeaveTypes(ltRes.data.filter(lt => lt.active));
        setBalance(balRes.data);
      } catch (e) { console.error(e); }
    };
    load();
  }, []);

  useEffect(() => {
    if (form.leaveTypeId && balance.length > 0) {
      const bal = balance.find(b => b.leaveType?.id == form.leaveTypeId);
      setSelectedBalance(bal);
    } else {
      setSelectedBalance(null);
    }
  }, [form.leaveTypeId, balance]);

  const calcDays = () => {
    if (!form.startDate || !form.endDate) return 0;
    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    if (end < start) return 0;
    let count = 0;
    const curr = new Date(start);
    while (curr <= end) {
      const day = curr.getDay();
      if (day !== 0 && day !== 6) count++;
      curr.setDate(curr.getDate() + 1);
    }
    return count;
  };

  const estimatedDays = calcDays();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (new Date(form.endDate) < new Date(form.startDate)) {
      setError('End date cannot be before start date'); return;
    }
    setLoading(true);
    try {
      const res = await employeeAPI.applyLeave({
        leaveTypeId: parseInt(form.leaveTypeId),
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason,
      });
      setSuccess(res.data.message || 'Leave applied successfully!');
      setForm({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply leave');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Apply for Leave</h1>
          <p className="page-subtitle">Submit a new leave request</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          {error && <div className="alert alert-error"><AlertCircle size={16} /><span>{error}</span></div>}
          {success && <div className="alert alert-success"><CheckCircle size={16} /><span>{success}</span></div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="leave-type">Leave Type</label>
              <select id="leave-type" className="form-control" value={form.leaveTypeId} onChange={e => setForm({ ...form, leaveTypeId: e.target.value })} required>
                <option value="">Select leave type...</option>
                {leaveTypes.map(lt => (
                  <option key={lt.id} value={lt.id}>{lt.name} ({lt.defaultDays} days/year)</option>
                ))}
              </select>
            </div>

            <div className="grid grid-2" style={{ gap: '1rem', marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="start-date">Start Date</label>
                <input id="start-date" className="form-control" type="date" min={today} value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="end-date">End Date</label>
                <input id="end-date" className="form-control" type="date" min={form.startDate || today} value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reason">Reason for Leave</label>
              <textarea id="reason" className="form-control" rows={4} placeholder="Please describe the reason for your leave request (min 10 characters)..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required minLength={10} style={{ resize: 'vertical' }} />
            </div>

            <button id="apply-leave-btn" type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Submitting...</> : <><Send size={18} /> Submit Request</>}
            </button>
          </form>
        </div>

        {/* Info Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Estimated days */}
          {(form.startDate && form.endDate) && (
            <div className="card" style={{ background: 'var(--color-info-bg)', borderColor: 'rgba(59,130,246,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Calendar size={20} color="var(--color-info)" />
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-info)' }}>{estimatedDays}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Estimated Working Days</div>
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.75rem' }}>Weekends excluded. Holidays will also be excluded by the server.</p>
            </div>
          )}

          {/* Selected balance */}
          {selectedBalance && (
            <div className="card">
              <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Info size={16} color="var(--color-brand-primary)" /> {selectedBalance.leaveType?.name} Balance
              </h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted" style={{ fontSize: '0.875rem' }}>Total Allocated</span>
                <span style={{ fontWeight: 600 }}>{selectedBalance.totalDays} days</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted" style={{ fontSize: '0.875rem' }}>Used</span>
                <span style={{ fontWeight: 600, color: 'var(--color-warning)' }}>{selectedBalance.usedDays} days</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="text-muted" style={{ fontSize: '0.875rem' }}>Remaining</span>
                <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{selectedBalance.totalDays - selectedBalance.usedDays} days</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${((selectedBalance.usedDays / selectedBalance.totalDays) * 100).toFixed(0)}%` }} />
              </div>
            </div>
          )}

          {/* Validation hints */}
          <div className="card">
            <h4 style={{ marginBottom: '1rem' }}>📋 Validation Rules</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                ['✅', 'Weekends are automatically excluded'],
                ['✅', 'Public holidays are not counted'],
                ['✅', 'Overlapping requests are blocked'],
                ['✅', 'Balance is checked before applying'],
                ['✅', 'Future dates only'],
              ].map(([icon, text]) => (
                <li key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  <span>{icon}</span> {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
