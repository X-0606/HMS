import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import './StudentDashboard.css';

const Spinner = () => <div className="std-spinner"></div>;

const StatusBadge = ({ status }) => {
  const map = {
    Paid: 'sbadge-green', Pending: 'sbadge-yellow', Overdue: 'sbadge-red',
    Active: 'sbadge-green', Vacated: 'sbadge-red',
    'In-Progress': 'sbadge-blue', Resolved: 'sbadge-green', Closed: 'sbadge-gray',
  };
  return <span className={`sbadge ${map[status] || 'sbadge-gray'}`}>{status}</span>;
};

// ── Room Allocation Tab ──────────────────────────────────
const RoomTab = ({ profile, loading }) => {
  if (loading) return <div className="std-center"><Spinner /></div>;
  if (!profile) return <div className="std-empty">Profile data unavailable.</div>;

  const hasRoom = !!profile.room_number;

  return (
    <div>
      <h2>Room Allocation</h2>
      <div className="std-profile-card">
        <div className="profile-row">
          <div className="profile-avatar">{(profile.name || 'S')[0].toUpperCase()}</div>
          <div>
            <div className="profile-name">{profile.name}</div>
            <div className="profile-roll">{profile.r_no}</div>
          </div>
        </div>
        <div className="profile-grid">
          <div className="profile-item">
            <span className="pi-label">Program</span>
            <span className="pi-val">{profile.program || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="pi-label">Email</span>
            <span className="pi-val">{profile.email}</span>
          </div>
          <div className="profile-item">
            <span className="pi-label">Phone</span>
            <span className="pi-val">{profile.phone || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="pi-label">Guardian</span>
            <span className="pi-val">{profile.guardian_name || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="pi-label">Emergency</span>
            <span className="pi-val">{profile.emergency_contact || '—'}</span>
          </div>
        </div>
      </div>

      {hasRoom ? (
        <div className="std-room-card">
          <div className="room-card-header">
            <span className="material-symbols-outlined">hotel</span>
            <h3>Room Details</h3>
          </div>
          <div className="room-grid">
            <div className="room-item">
              <span className="ri-label">Hostel</span>
              <span className="ri-val">{profile.hostel_name}</span>
            </div>
            <div className="room-item">
              <span className="ri-label">Type</span>
              <span className="ri-val">{profile.hostel_type}</span>
            </div>
            <div className="room-item">
              <span className="ri-label">Room Number</span>
              <span className="ri-val ri-big">{profile.room_number}</span>
            </div>
            <div className="room-item">
              <span className="ri-label">Floor</span>
              <span className="ri-val">Floor {profile.floor}</span>
            </div>
            <div className="room-item">
              <span className="ri-label">Capacity</span>
              <span className="ri-val">{profile.capacity} beds</span>
            </div>
            <div className="room-item">
              <span className="ri-label">Move-in Date</span>
              <span className="ri-val">{profile.join_date ? new Date(profile.join_date).toLocaleDateString('en-IN') : '—'}</span>
            </div>
            {profile.hostel_address && (
              <div className="room-item full">
                <span className="ri-label">Address</span>
                <span className="ri-val">{profile.hostel_address}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="std-unallocated">
          <span className="material-symbols-outlined">hotel_class</span>
          <p>No room allocated yet. Please contact the admin.</p>
        </div>
      )}
    </div>
  );
};

// ── Fees Tab ─────────────────────────────────────────────
const FeesTab = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getFees()
      .then(setFees)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="std-center"><Spinner /></div>;

  const paid = fees.filter(f => f.status === 'Paid').reduce((s, f) => s + parseFloat(f.amount), 0);
  const pending = fees.filter(f => f.status !== 'Paid').reduce((s, f) => s + parseFloat(f.amount), 0);

  return (
    <div>
      <h2>Fee Status</h2>
      {error && <div className="std-error">{error}</div>}

      <div className="fee-cards">
        <div className="fee-card green">
          <span className="material-symbols-outlined">check_circle</span>
          <div>
            <div className="fc-val">₹{paid.toLocaleString('en-IN')}</div>
            <div className="fc-label">Total Paid</div>
          </div>
        </div>
        <div className="fee-card yellow">
          <span className="material-symbols-outlined">pending</span>
          <div>
            <div className="fc-val">₹{pending.toLocaleString('en-IN')}</div>
            <div className="fc-label">Pending / Overdue</div>
          </div>
        </div>
      </div>

      {fees.length === 0 ? (
        <div className="std-empty">No fee records found.</div>
      ) : (
        <div className="std-table-wrap">
          <table>
            <thead>
              <tr><th>Semester</th><th>Amount</th><th>Payment Date</th><th>Mode</th><th>Status</th></tr>
            </thead>
            <tbody>
              {fees.map(f => (
                <tr key={f.fee_id}>
                  <td>{f.semester}</td>
                  <td>₹{Number(f.amount).toLocaleString('en-IN')}</td>
                  <td>{f.payment_date ? new Date(f.payment_date).toLocaleDateString('en-IN') : '—'}</td>
                  <td>{f.payment_mode || '—'}</td>
                  <td><StatusBadge status={f.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Complaints Tab ───────────────────────────────────────
const ComplaintsTab = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ category: 'Plumbing', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadComplaints = useCallback(() => {
    api.getComplaints()
      .then(setComplaints)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadComplaints(); }, [loadComplaints]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.description.trim().length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }
    setSubmitting(true); setError('');
    try {
      await api.raiseComplaint(form);
      setSuccess('Complaint raised successfully!');
      setForm({ category: 'Plumbing', description: '' });
      setTimeout(() => setSuccess(''), 4000);
      loadComplaints();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = { Pending: 'sbadge-yellow', 'In-Progress': 'sbadge-blue', Resolved: 'sbadge-green', Closed: 'sbadge-gray' };

  return (
    <div>
      <h2>Complaints</h2>

      {/* Submit form */}
      <div className="complaint-form-card">
        <h3>
          <span className="material-symbols-outlined">add_circle</span>
          Raise New Complaint
        </h3>
        {error && (
          <div className="std-error">
            <span className="material-symbols-outlined">error</span>{error}
          </div>
        )}
        {success && (
          <div className="std-success">
            <span className="material-symbols-outlined">check_circle</span>{success}
          </div>
        )}
        <form onSubmit={handleSubmit} className="complaint-form">
          <div className="cf-field">
            <label>Category *</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
              <option>Plumbing</option>
              <option>Electrical</option>
              <option>Internet</option>
              <option>Housekeeping</option>
              <option>Other</option>
            </select>
          </div>
          <div className="cf-field">
            <label>Description * <span className="cf-hint">(min 20 characters, {form.description.length} typed)</span></label>
            <textarea
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Describe your issue in detail…"
              rows={4}
              required
              minLength={20}
            />
          </div>
          <button type="submit" className="std-btn-primary" disabled={submitting}>
            {submitting ? <Spinner /> : 'Submit Complaint'}
          </button>
        </form>
      </div>

      {/* Complaint history */}
      <h3 style={{marginTop:'28px', marginBottom:'14px', color:'#e2e8f0'}}>My Complaints</h3>
      {loading ? <div className="std-center"><Spinner /></div> : (
        complaints.length === 0 ? (
          <div className="std-empty">No complaints submitted yet.</div>
        ) : (
          <div className="complaint-list">
            {complaints.map(c => (
              <div className="complaint-item" key={c.complaint_id}>
                <div className="ci-top">
                  <span className="sbadge sbadge-blue">{c.category}</span>
                  <span className={`sbadge ${statusColor[c.resolution_status] || 'sbadge-gray'}`}>
                    {c.resolution_status}
                  </span>
                  <span className="ci-date">{new Date(c.date_raised).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="ci-desc">{c.description}</div>
                {c.admin_remark && (
                  <div className="ci-remark">
                    <span className="material-symbols-outlined">admin_panel_settings</span>
                    <span>{c.admin_remark}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};

// ── Main Student Dashboard ───────────────────────────────
const TABS = [
  { key: 'room',       label: 'Room Allocation', icon: 'hotel' },
  { key: 'fees',       label: 'Fee Status',       icon: 'payments' },
  { key: 'complaints', label: 'Complaints',        icon: 'report_problem' },
];

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('room');
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('hms_user') || '{}');

  useEffect(() => {
    api.getProfile()
      .then(setProfile)
      .catch(console.error)
      .finally(() => setProfileLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    localStorage.removeItem('atelier_user');
    navigate('/');
  };

  return (
    <div className="std-dashboard">
      {/* Sidebar */}
      <div className="std-sidebar">
        <div className="std-sidebar-logo">
          <div className="std-logo-icon">
            <span className="material-symbols-outlined">apartment</span>
          </div>
          <div>
            <div className="std-logo-title">HMS</div>
            <div className="std-logo-sub">Student Portal</div>
          </div>
        </div>

        <nav className="std-nav">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`std-nav-btn ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              <span className="material-symbols-outlined">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        <div className="std-sidebar-footer">
          <div className="std-user">
            <div className="std-avatar">{(profile?.name || user?.name || 'S')[0].toUpperCase()}</div>
            <div className="std-user-info">
              <div className="std-user-name">{profile?.name || user?.name || 'Student'}</div>
              <div className="std-user-roll">{profile?.r_no || user?.rollNo || ''}</div>
            </div>
          </div>
          <button className="std-logout" onClick={handleLogout} title="Logout">
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="std-content">
        {activeTab === 'room'       && <RoomTab profile={profile} loading={profileLoading} />}
        {activeTab === 'fees'       && <FeesTab />}
        {activeTab === 'complaints' && <ComplaintsTab />}
      </div>
    </div>
  );
};

export default StudentDashboard;
