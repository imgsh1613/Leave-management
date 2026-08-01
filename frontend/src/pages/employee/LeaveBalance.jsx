import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../api/api';
import { TrendingUp } from 'lucide-react';

export default function LeaveBalance() {
  const [balance, setBalance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeAPI.getBalance()
      .then(res => setBalance(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Balance</h1>
          <p className="page-subtitle">Your leave quota for {new Date().getFullYear()}</p>
        </div>
      </div>

      {balance.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h3>No leave balance configured</h3>
          <p>Please contact your administrator.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {balance.map(b => {
            const used = b.usedDays || 0;
            const total = b.totalDays || 1;
            const remaining = total - used;
            const pct = Math.min((used / total) * 100, 100);
            const color = pct >= 80 ? 'var(--color-danger)' : pct >= 50 ? 'var(--color-warning)' : 'var(--color-success)';

            return (
              <div className="card" key={b.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{b.leaveType?.name}</h3>
                    <p style={{ fontSize: '0.8rem' }}>{b.leaveType?.description}</p>
                  </div>
                  <div style={{ width: '40px', height: '40px', background: 'var(--color-brand-glow)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp size={18} color="var(--color-brand-primary)" />
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: color, lineHeight: 1 }}>{remaining}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>days remaining</div>
                </div>

                <div className="progress-bar-container" style={{ marginBottom: '1rem' }}>
                  <div className="progress-bar" style={{ width: `${pct}%`, background: `linear-gradient(135deg, ${color}, ${color}aa)` }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', textAlign: 'center' }}>
                  <div style={{ padding: '0.5rem', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 700 }}>{total}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Total</div>
                  </div>
                  <div style={{ padding: '0.5rem', background: 'var(--color-danger-bg)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-danger)' }}>{used}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Used</div>
                  </div>
                  <div style={{ padding: '0.5rem', background: 'var(--color-success-bg)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-success)' }}>{remaining}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Left</div>
                  </div>
                </div>

                {b.leaveType?.carryForward && (
                  <div style={{ marginTop: '1rem', padding: '0.5rem 0.75rem', background: 'var(--color-info-bg)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--color-info)' }}>
                    ✓ Carry forward enabled
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
