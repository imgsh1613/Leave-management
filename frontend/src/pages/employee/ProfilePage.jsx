import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../api/api';
import { User, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    employeeAPI.getProfile()
      .then(res => setProfile(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const res = await employeeAPI.updateProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        address: profile.address,
        gender: profile.gender,
        designation: profile.designation,
      });
      setProfile(res.data);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!profile) return <div className="empty-state"><h3>Profile not found</h3></div>;

  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Profile Card */}
        <div>
          <div className="card" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ width: '80px', height: '80px', background: 'var(--color-brand-gradient)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.5rem', fontWeight: 700, color: 'white', boxShadow: 'var(--shadow-brand)' }}>
              {initials}
            </div>
            <h2 style={{ marginBottom: '0.25rem' }}>{profile.firstName} {profile.lastName}</h2>
            <p className="text-muted" style={{ marginBottom: '0.5rem' }}>{profile.designation}</p>
            <span className="badge badge-info">{profile.employeeCode}</span>
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--color-bg-secondary)', borderRadius: '10px', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Username</span>
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{profile.user?.username}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Email</span>
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{profile.user?.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Department</span>
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{profile.department?.name || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Joined</span>
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{profile.joiningDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={20} color="var(--color-brand-primary)" /> Edit Information
          </h3>

          {error && <div className="alert alert-error"><AlertCircle size={16} /><span>{error}</span></div>}
          {success && <div className="alert alert-success"><CheckCircle size={16} /><span>{success}</span></div>}

          <form onSubmit={handleSave}>
            <div className="grid grid-2" style={{ gap: '1rem', marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-control" type="text" value={profile.firstName} onChange={e => setProfile({ ...profile, firstName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-control" type="text" value={profile.lastName} onChange={e => setProfile({ ...profile, lastName: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-control" type="tel" placeholder="+91 98765 43210" value={profile.phone || ''} onChange={e => setProfile({ ...profile, phone: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-control" value={profile.gender || 'OTHER'} onChange={e => setProfile({ ...profile, gender: e.target.value })}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other / Prefer not to say</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea className="form-control" rows={3} placeholder="Your address..." value={profile.address || ''} onChange={e => setProfile({ ...profile, address: e.target.value })} style={{ resize: 'vertical' }} />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
