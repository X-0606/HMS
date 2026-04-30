import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import './AdminDashboard.css';

// ─── Small helpers ────────────────────────────────────────────
const Spinner = () => <div className="spinner-sm"></div>;

const StatusBadge = ({ status }) => {
  const map = {
    Active: 'badge-green', Vacated: 'badge-red', Pending: 'badge-yellow',
    Paid: 'badge-green', Overdue: 'badge-red',
    'In-Progress': 'badge-blue', Resolved: 'badge-green', Closed: 'badge-gray',
    true: 'badge-green', false: 'badge-red',
  };
  const label = status === true ? 'Active' : status === false ? 'Inactive' : status;
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{label}</span>;
};

const Modal = ({ title, onClose, children }) => (
  <div className="modal-overlay" onClick={(e) => e.target.classList.contains('modal-overlay') && onClose()}>
    <div className="modal-box">
      <div className="modal-header">
        <h3>{title}</h3>
        <button className="modal-close" onClick={onClose}>
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </div>
  </div>
);

const Alert = ({ type, message, onClose }) => (
  <div className={`alert alert-${type}`}>
    <span className="material-symbols-outlined">
      {type === 'success' ? 'check_circle' : 'error'}
    </span>
    {message}
    <button onClick={onClose} className="alert-close">×</button>
  </div>
);

// ─── Section: Reports ─────────────────────────────────────────
const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.getReports().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="loading-center"><Spinner /></div>;
  if (!data) return <p>Failed to load reports.</p>;
  return (
    <div>
      <h2>Dashboard Reports</h2>
      <div className="stats-grid">
        <div className="stat-card blue">
          <span className="material-symbols-outlined">school</span>
          <div><div className="stat-num">{data.students.total}</div><div className="stat-label">Total Students</div></div>
          <div className="stat-sub">{data.students.active} Active · {data.students.inactive} Inactive</div>
        </div>
        <div className="stat-card green">
          <span className="material-symbols-outlined">bed</span>
          <div><div className="stat-num">{data.rooms.total_rooms}</div><div className="stat-label">Total Rooms</div></div>
          <div className="stat-sub">{data.rooms.occupied || 0} Occupied · {(data.rooms.total_capacity - (data.rooms.occupied || 0))} Free</div>
        </div>
        <div className="stat-card purple">
          <span className="material-symbols-outlined">payments</span>
          <div><div className="stat-num">₹{Number(data.fees.collected || 0).toLocaleString('en-IN')}</div><div className="stat-label">Fees Collected</div></div>
          <div className="stat-sub">{data.fees.pending_count} Pending · {data.fees.overdue_count} Overdue</div>
        </div>
        <div className="stat-card orange">
          <span className="material-symbols-outlined">report_problem</span>
          <div><div className="stat-num">{data.complaints.total}</div><div className="stat-label">Complaints</div></div>
          <div className="stat-sub">{data.complaints.pending} Open · {data.complaints.resolved} Resolved</div>
        </div>
      </div>
      <div className="stats-grid" style={{marginTop:'16px'}}>
        <div className="stat-card teal">
          <span className="material-symbols-outlined">meeting_room</span>
          <div><div className="stat-num">{data.allocations.active}</div><div className="stat-label">Active Allocations</div></div>
          <div className="stat-sub">{data.allocations.vacated} Vacated</div>
        </div>
        <div className="stat-card pink">
          <span className="material-symbols-outlined">domain</span>
          <div><div className="stat-num">{data.rooms.total_capacity}</div><div className="stat-label">Total Capacity</div></div>
          <div className="stat-sub">Across all hostels &amp; rooms</div>
        </div>
      </div>
    </div>
  );
};

// ─── Section: Hostels ─────────────────────────────────────────
const Hostels = ({ notify }) => {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'Boys', address: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.getHostels().then(setHostels).catch(e => notify('error', e.message)).finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ name: '', type: 'Boys', address: '' }); setModal('add'); };
  const openEdit = (h) => { setForm({ name: h.name, type: h.type, address: h.address }); setModal(h); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') {
        await api.addHostel(form);
        notify('success', 'Hostel added successfully');
      } else {
        await api.updateHostel(modal.hostel_id, form);
        notify('success', 'Hostel updated successfully');
      }
      setModal(null); load();
    } catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this hostel? All rooms will also be deleted.')) return;
    try { await api.deleteHostel(id); notify('success', 'Hostel deleted'); load(); }
    catch (err) { notify('error', err.message); }
  };

  return (
    <div>
      <div className="section-header">
        <h2>Manage Hostels</h2>
        <button className="btn-primary" onClick={openAdd}>
          <span className="material-symbols-outlined">add</span> Add Hostel
        </button>
      </div>
      {loading ? <div className="loading-center"><Spinner /></div> : (
        <div className="card-grid">
          {hostels.map(h => (
            <div className="hostel-card" key={h.hostel_id}>
              <div className="hostel-icon"><span className="material-symbols-outlined">domain</span></div>
              <div className="hostel-info">
                <div className="hostel-name">{h.name}</div>
                <div className="hostel-meta">
                  <span className="badge badge-blue">{h.type}</span>
                  <span>{h.room_count} rooms</span>
                  <span>Cap: {h.total_capacity}</span>
                </div>
                <div className="hostel-address">{h.address || '—'}</div>
              </div>
              <div className="row-actions">
                <button className="btn-icon" onClick={() => openEdit(h)} title="Edit">
                  <span className="material-symbols-outlined">edit</span>
                </button>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(h.hostel_id)} title="Delete">
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            </div>
          ))}
          {hostels.length === 0 && <p className="empty-msg">No hostels found. Add one to get started.</p>}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Hostel' : 'Edit Hostel'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="form-grid">
            <div className="form-field">
              <label>Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-field">
              <label>Type *</label>
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option>Boys</option><option>Girls</option><option>International</option>
              </select>
            </div>
            <div className="form-field full">
              <label>Address</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ─── Section: Rooms ───────────────────────────────────────────
const Rooms = ({ notify }) => {
  const [rooms, setRooms] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ hostel_id: '', room_number: '', floor: 0, capacity: 2 });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getRooms(), api.getHostels()])
      .then(([r, h]) => { setRooms(r); setHostels(h); })
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ hostel_id: hostels[0]?.hostel_id || '', room_number: '', floor: 0, capacity: 2 }); setModal('add'); };
  const openEdit = (r) => { setForm({ hostel_id: r.hostel_id, room_number: r.room_number, floor: r.floor, capacity: r.capacity }); setModal(r); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await api.addRoom(form); notify('success', 'Room added'); }
      else { await api.updateRoom(modal.room_id, form); notify('success', 'Room updated'); }
      setModal(null); load();
    } catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this room?')) return;
    try { await api.deleteRoom(id); notify('success', 'Room deleted'); load(); }
    catch (err) { notify('error', err.message); }
  };

  const filtered = rooms.filter(r =>
    !filter || r.hostel_id === parseInt(filter)
  );

  return (
    <div>
      <div className="section-header">
        <h2>Manage Rooms</h2>
        <div className="header-right">
          <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Hostels</option>
            {hostels.map(h => <option key={h.hostel_id} value={h.hostel_id}>{h.name}</option>)}
          </select>
          <button className="btn-primary" onClick={openAdd}>
            <span className="material-symbols-outlined">add</span> Add Room
          </button>
        </div>
      </div>
      {loading ? <div className="loading-center"><Spinner /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Room No</th><th>Hostel</th><th>Floor</th><th>Capacity</th><th>Occupied</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(r => {
                const occ = parseInt(r.current_occupancy || 0);
                const full = occ >= r.capacity;
                return (
                  <tr key={r.room_id}>
                    <td><strong>{r.room_number}</strong></td>
                    <td>{r.hostel_name}</td>
                    <td>Floor {r.floor}</td>
                    <td>{r.capacity}</td>
                    <td>
                      <div className="occ-bar">
                        <div className="occ-fill" style={{width:`${(occ/r.capacity)*100}%`, background: full ? '#ef4444' : '#22c55e'}}></div>
                      </div>
                      {occ}/{r.capacity}
                    </td>
                    <td><span className={`badge ${full ? 'badge-red' : 'badge-green'}`}>{full ? 'Full' : 'Available'}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-icon" onClick={() => openEdit(r)}><span className="material-symbols-outlined">edit</span></button>
                        <button className="btn-icon btn-danger" onClick={() => handleDelete(r.room_id)}><span className="material-symbols-outlined">delete</span></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={7} className="empty-td">No rooms found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Room' : 'Edit Room'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="form-grid">
            <div className="form-field">
              <label>Hostel *</label>
              <select value={form.hostel_id} onChange={e => setForm({...form, hostel_id: e.target.value})} required>
                {hostels.map(h => <option key={h.hostel_id} value={h.hostel_id}>{h.name}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Room Number *</label>
              <input value={form.room_number} onChange={e => setForm({...form, room_number: e.target.value})} placeholder="e.g. A-101" required />
            </div>
            <div className="form-field">
              <label>Floor</label>
              <input type="number" value={form.floor} onChange={e => setForm({...form, floor: parseInt(e.target.value)})} min="0" />
            </div>
            <div className="form-field">
              <label>Capacity *</label>
              <input type="number" value={form.capacity} onChange={e => setForm({...form, capacity: parseInt(e.target.value)})} min="1" required />
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ─── Section: Students ────────────────────────────────────────
const Students = ({ notify }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [pwdModal, setPwdModal] = useState(null);
  const [form, setForm] = useState({ r_no:'', name:'', email:'', phone:'', program:'B.Tech', emergency_contact:'', guardian_name:'', password:'' });
  const [newPwd, setNewPwd] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api.getStudents().then(setStudents).catch(e => notify('error', e.message)).finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm({ r_no:'', name:'', email:'', phone:'', program:'B.Tech', emergency_contact:'', guardian_name:'', password:'' });
    setModal('add');
  };
  const openEdit = (s) => {
    setForm({ r_no: s.r_no, name: s.name, email: s.email, phone: s.phone || '', program: s.program || 'B.Tech', emergency_contact: s.emergency_contact || '', guardian_name: s.guardian_name || '' });
    setModal(s);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await api.registerStudent(form); notify('success', 'Student registered successfully'); }
      else { await api.updateStudent(modal.student_id, form); notify('success', 'Student updated'); }
      setModal(null); load();
    } catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const handleToggleActive = async (s) => {
    const action = s.is_active ? api.deactivateStudent : api.reactivateStudent;
    try { await action(s.student_id); notify('success', s.is_active ? 'Student deactivated' : 'Student reactivated'); load(); }
    catch (err) { notify('error', err.message); }
  };

  const handleResetPwd = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.resetStudentPassword(pwdModal.student_id, newPwd); notify('success', 'Password reset'); setPwdModal(null); setNewPwd(''); }
    catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const filtered = students.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.r_no.toLowerCase().includes(search.toLowerCase())
  );

  const programs = ['B.Tech', 'M.Tech', 'PhD', 'MCA'];

  return (
    <div>
      <div className="section-header">
        <h2>Manage Students</h2>
        <div className="header-right">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Search by name or roll no…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={openAdd}>
            <span className="material-symbols-outlined">add</span> Add Student
          </button>
        </div>
      </div>
      {loading ? <div className="loading-center"><Spinner /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Roll No</th><th>Name</th><th>Program</th><th>Room</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.student_id}>
                  <td><code>{s.r_no}</code></td>
                  <td>{s.name}</td>
                  <td>{s.program || '—'}</td>
                  <td>{s.room_number ? `${s.hostel_name} / ${s.room_number}` : <span className="text-muted">Unallocated</span>}</td>
                  <td>{s.email}</td>
                  <td><StatusBadge status={s.is_active} /></td>
                  <td>
                    <div className="row-actions">
                      <button className="btn-icon" onClick={() => openEdit(s)} title="Edit"><span className="material-symbols-outlined">edit</span></button>
                      <button className="btn-icon" onClick={() => { setPwdModal(s); setNewPwd(''); }} title="Reset Password"><span className="material-symbols-outlined">lock_reset</span></button>
                      <button className={`btn-icon ${s.is_active ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggleActive(s)} title={s.is_active ? 'Deactivate' : 'Reactivate'}>
                        <span className="material-symbols-outlined">{s.is_active ? 'person_off' : 'person'}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="empty-td">No students found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Register Student' : 'Edit Student'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="form-grid">
            <div className="form-field">
              <label>Roll Number *</label>
              <input value={form.r_no} onChange={e => setForm({...form, r_no: e.target.value})} required disabled={modal !== 'add'} />
            </div>
            <div className="form-field">
              <label>Full Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-field">
              <label>Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div className="form-field">
              <label>Program</label>
              <select value={form.program} onChange={e => setForm({...form, program: e.target.value})}>
                {programs.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Emergency Contact</label>
              <input value={form.emergency_contact} onChange={e => setForm({...form, emergency_contact: e.target.value})} />
            </div>
            <div className="form-field full">
              <label>Guardian Name</label>
              <input value={form.guardian_name} onChange={e => setForm({...form, guardian_name: e.target.value})} />
            </div>
            {modal === 'add' && (
              <div className="form-field full">
                <label>Initial Password *</label>
                <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
              </div>
            )}
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}

      {pwdModal && (
        <Modal title={`Reset Password — ${pwdModal.name}`} onClose={() => setPwdModal(null)}>
          <form onSubmit={handleResetPwd} className="form-grid">
            <div className="form-field full">
              <label>New Password *</label>
              <input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} required minLength={6} autoFocus />
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setPwdModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Reset'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ─── Section: Allocations ─────────────────────────────────────
const Allocations = ({ notify }) => {
  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ student_id: '', room_id: '', join_date: new Date().toISOString().split('T')[0] });
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Active');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getAllocations(), api.getStudents(), api.getRooms()])
      .then(([a, s, r]) => {
        setAllocations(a);
        setStudents(s.filter(st => st.is_active && !st.room_id));
        setRooms(r.filter(rm => parseInt(rm.current_occupancy || 0) < rm.capacity));
      })
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const handleAllocate = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.allocateRoom(form); notify('success', 'Room allocated successfully'); setModal(false); load(); }
    catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const handleVacate = async (id) => {
    if (!confirm('Mark this allocation as vacated?')) return;
    try { await api.vacateRoom(id); notify('success', 'Room vacated'); load(); }
    catch (err) { notify('error', err.message); }
  };

  const filtered = allocations.filter(a => !filterStatus || a.status === filterStatus);

  return (
    <div>
      <div className="section-header">
        <h2>Room Allocations</h2>
        <div className="header-right">
          <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All</option>
            <option value="Active">Active</option>
            <option value="Vacated">Vacated</option>
            <option value="Pending">Pending</option>
          </select>
          <button className="btn-primary" onClick={() => { setForm({ student_id: '', room_id: '', join_date: new Date().toISOString().split('T')[0] }); setModal(true); }}>
            <span className="material-symbols-outlined">add</span> Allocate Room
          </button>
        </div>
      </div>
      {loading ? <div className="loading-center"><Spinner /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Roll No</th><th>Hostel</th><th>Room</th><th>Join Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.allocation_id}>
                  <td>{a.student_name}</td>
                  <td><code>{a.r_no}</code></td>
                  <td>{a.hostel_name}</td>
                  <td>{a.room_number}</td>
                  <td>{a.join_date ? new Date(a.join_date).toLocaleDateString('en-IN') : '—'}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>
                    {a.status === 'Active' && (
                      <button className="btn-icon btn-danger" onClick={() => handleVacate(a.allocation_id)} title="Vacate">
                        <span className="material-symbols-outlined">logout</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="empty-td">No allocations found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="Allocate Room to Student" onClose={() => setModal(false)}>
          {students.length === 0 || rooms.length === 0 ? (
            <div className="empty-msg">
              {students.length === 0 ? 'No unallocated active students available.' : 'No rooms with available capacity.'}
            </div>
          ) : (
            <form onSubmit={handleAllocate} className="form-grid">
              <div className="form-field full">
                <label>Student *</label>
                <select value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} required>
                  <option value="">Select student…</option>
                  {students.map(s => <option key={s.student_id} value={s.student_id}>{s.name} ({s.r_no})</option>)}
                </select>
              </div>
              <div className="form-field full">
                <label>Room *</label>
                <select value={form.room_id} onChange={e => setForm({...form, room_id: e.target.value})} required>
                  <option value="">Select room…</option>
                  {rooms.map(r => <option key={r.room_id} value={r.room_id}>{r.hostel_name} — {r.room_number} (Floor {r.floor}, {r.current_occupancy}/{r.capacity} occupied)</option>)}
                </select>
              </div>
              <div className="form-field full">
                <label>Join Date *</label>
                <input type="date" value={form.join_date} onChange={e => setForm({...form, join_date: e.target.value})} required />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Allocate'}</button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
};

// ─── Section: Fees ────────────────────────────────────────────
const Fees = ({ notify }) => {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ student_id:'', amount:'', semester:'', payment_date: new Date().toISOString().split('T')[0], payment_mode:'Online', status:'Paid' });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getAllFees(), api.getStudents()])
      .then(([f, s]) => { setFees(f); setStudents(s.filter(st => st.is_active)); })
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm({ student_id:'', amount:'', semester:'', payment_date: new Date().toISOString().split('T')[0], payment_mode:'Online', status:'Paid' });
    setModal('add');
  };
  const openEdit = (f) => {
    setForm({ student_id: f.student_id, amount: f.amount, semester: f.semester, payment_date: f.payment_date?.split('T')[0] || '', payment_mode: f.payment_mode, status: f.status });
    setModal(f);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await api.recordFee(form); notify('success', 'Fee recorded'); }
      else { await api.updateFee(modal.fee_id, form); notify('success', 'Fee updated'); }
      setModal(null); load();
    } catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this fee record?')) return;
    try { await api.deleteFee(id); notify('success', 'Fee record deleted'); load(); }
    catch (err) { notify('error', err.message); }
  };

  const filtered = fees.filter(f =>
    !search || f.student_name?.toLowerCase().includes(search.toLowerCase()) || f.r_no?.toLowerCase().includes(search.toLowerCase())
  );

  const totalCollected = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + parseFloat(f.amount), 0);

  return (
    <div>
      <div className="section-header">
        <h2>Fee Management</h2>
        <div className="header-right">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Search student…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={openAdd}>
            <span className="material-symbols-outlined">add</span> Record Fee
          </button>
        </div>
      </div>
      <div className="fee-summary">
        <div className="fee-stat">
          <span className="fee-stat-label">Total Collected</span>
          <span className="fee-stat-val green">₹{totalCollected.toLocaleString('en-IN')}</span>
        </div>
        <div className="fee-stat">
          <span className="fee-stat-label">Pending</span>
          <span className="fee-stat-val yellow">{fees.filter(f => f.status === 'Pending').length}</span>
        </div>
        <div className="fee-stat">
          <span className="fee-stat-label">Overdue</span>
          <span className="fee-stat-val red">{fees.filter(f => f.status === 'Overdue').length}</span>
        </div>
      </div>
      {loading ? <div className="loading-center"><Spinner /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Roll No</th><th>Semester</th><th>Amount</th><th>Date</th><th>Mode</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(f => (
                <tr key={f.fee_id}>
                  <td>{f.student_name}</td>
                  <td><code>{f.r_no}</code></td>
                  <td>{f.semester}</td>
                  <td>₹{Number(f.amount).toLocaleString('en-IN')}</td>
                  <td>{f.payment_date ? new Date(f.payment_date).toLocaleDateString('en-IN') : '—'}</td>
                  <td>{f.payment_mode}</td>
                  <td><StatusBadge status={f.status} /></td>
                  <td>
                    <div className="row-actions">
                      <button className="btn-icon" onClick={() => openEdit(f)}><span className="material-symbols-outlined">edit</span></button>
                      <button className="btn-icon btn-danger" onClick={() => handleDelete(f.fee_id)}><span className="material-symbols-outlined">delete</span></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={8} className="empty-td">No fee records found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Record Fee Payment' : 'Edit Fee Record'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="form-grid">
            <div className="form-field full">
              <label>Student *</label>
              <select value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} required disabled={modal !== 'add'}>
                <option value="">Select student…</option>
                {students.map(s => <option key={s.student_id} value={s.student_id}>{s.name} ({s.r_no})</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Semester *</label>
              <input value={form.semester} onChange={e => setForm({...form, semester: e.target.value})} placeholder="e.g. 2024-S1" required />
            </div>
            <div className="form-field">
              <label>Amount (₹) *</label>
              <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} min="1" step="0.01" required />
            </div>
            <div className="form-field">
              <label>Payment Date *</label>
              <input type="date" value={form.payment_date} onChange={e => setForm({...form, payment_date: e.target.value})} required />
            </div>
            <div className="form-field">
              <label>Payment Mode *</label>
              <select value={form.payment_mode} onChange={e => setForm({...form, payment_mode: e.target.value})}>
                <option>Online</option><option>Cash</option><option>Bank Transfer</option>
              </select>
            </div>
            <div className="form-field">
              <label>Status *</label>
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option>Paid</option><option>Pending</option><option>Overdue</option>
              </select>
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ─── Section: Complaints ──────────────────────────────────────
const Complaints = ({ notify }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ resolution_status: 'In-Progress', admin_remark: '' });
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api.getAllComplaints().then(setComplaints).catch(e => notify('error', e.message)).finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const openResolve = (c) => {
    setForm({ resolution_status: c.resolution_status === 'Pending' ? 'In-Progress' : c.resolution_status, admin_remark: c.admin_remark || '' });
    setModal(c);
  };

  const handleUpdate = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.updateComplaint(modal.complaint_id, form); notify('success', 'Complaint updated'); setModal(null); load(); }
    catch (err) { notify('error', err.message); }
    finally { setSaving(false); }
  };

  const filtered = complaints.filter(c => !filterStatus || c.resolution_status === filterStatus);

  const statusColor = { Pending: 'badge-yellow', 'In-Progress': 'badge-blue', Resolved: 'badge-green', Closed: 'badge-gray' };

  return (
    <div>
      <div className="section-header">
        <h2>Complaints</h2>
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In-Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </div>
      {loading ? <div className="loading-center"><Spinner /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Category</th><th>Description</th><th>Raised</th><th>Status</th><th>Remark</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.complaint_id}>
                  <td>{c.student_name}<br/><small className="text-muted">{c.r_no}</small></td>
                  <td><span className="badge badge-blue">{c.category}</span></td>
                  <td className="desc-cell">{c.description}</td>
                  <td>{new Date(c.date_raised).toLocaleDateString('en-IN')}</td>
                  <td><span className={`badge ${statusColor[c.resolution_status] || 'badge-gray'}`}>{c.resolution_status}</span></td>
                  <td>{c.admin_remark || <span className="text-muted">—</span>}</td>
                  <td>
                    <button className="btn-icon" onClick={() => openResolve(c)} title="Update">
                      <span className="material-symbols-outlined">edit_note</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="empty-td">No complaints found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={`Update Complaint — ${modal.student_name}`} onClose={() => setModal(null)}>
          <div className="complaint-detail">
            <div className="cd-row"><strong>Category:</strong> {modal.category}</div>
            <div className="cd-row"><strong>Description:</strong> {modal.description}</div>
            <div className="cd-row"><strong>Raised:</strong> {new Date(modal.date_raised).toLocaleString('en-IN')}</div>
          </div>
          <form onSubmit={handleUpdate} className="form-grid" style={{marginTop:'16px'}}>
            <div className="form-field full">
              <label>Resolution Status *</label>
              <select value={form.resolution_status} onChange={e => setForm({...form, resolution_status: e.target.value})}>
                <option value="Pending">Pending</option>
                <option value="In-Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="form-field full">
              <label>Admin Remark</label>
              <textarea value={form.admin_remark} onChange={e => setForm({...form, admin_remark: e.target.value})} rows={3} placeholder="Optional remark…" />
            </div>
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Update'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ─── Main Admin Dashboard ─────────────────────────────────────
const TABS = [
  { key: 'reports',     label: 'Dashboard',   icon: 'dashboard' },
  { key: 'students',    label: 'Students',     icon: 'school' },
  { key: 'hostels',     label: 'Hostels',      icon: 'domain' },
  { key: 'rooms',       label: 'Rooms',        icon: 'bed' },
  { key: 'allocations', label: 'Allocations',  icon: 'meeting_room' },
  { key: 'fees',        label: 'Fees',         icon: 'payments' },
  { key: 'complaints',  label: 'Complaints',   icon: 'report_problem' },
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('reports');
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('hms_user') || '{}');

  const notify = useCallback((type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    localStorage.removeItem('atelier_user');
    navigate('/');
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <span className="material-symbols-outlined">apartment</span>
          </div>
          <div>
            <div className="sidebar-title">HMS</div>
            <div className="sidebar-subtitle">Admin Panel</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`sidebar-btn ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              <span className="material-symbols-outlined">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{(user.name || 'A')[0].toUpperCase()}</div>
            <div className="user-info">
              <div className="user-name">{user.name || 'Admin'}</div>
              <div className="user-role">Administrator</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {activeTab === 'reports'     && <Reports />}
        {activeTab === 'students'    && <Students notify={notify} />}
        {activeTab === 'hostels'     && <Hostels notify={notify} />}
        {activeTab === 'rooms'       && <Rooms notify={notify} />}
        {activeTab === 'allocations' && <Allocations notify={notify} />}
        {activeTab === 'fees'        && <Fees notify={notify} />}
        {activeTab === 'complaints'  && <Complaints notify={notify} />}
      </div>
    </div>
  );
};

export default AdminDashboard;
