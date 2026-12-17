import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Copy, Eye, EyeOff, KeyRound, Mail, Plus, Power, Search, Ticket, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  Modal,
  Pagination,
  ProgressBar,
  SkeletonRows,
  StatusBadge,
  fmtDate,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';
import { COUNTRIES, getStatesForCountry, getDistrictsForState } from '../data/locationData.js';

const EMPTY_FORM = {
  firstName: '',
  middleName: '',
  lastName: '',
  username: '',
  temporaryPassword: 'in1',
  email: '',
  mobile: '',
  alternativeMobile: '',
  gender: '',
  dateOfBirth: '',
  departmentCode: 'TELECALLING',
  designationCode: 'TELECALLING_EXEC',
  role: 'TELECALLING',
  dateOfJoining: new Date().toISOString().slice(0, 10),
  country: 'India',
  state: '',
  district: '',
  city: '',
  postalCode: '',
  address: '',
  status: 'ACTIVE',
};

function buildUsernameFromFirstName(first, serial = 1) {
  const clean = String(first || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
  return clean ? `${clean}inn${serial}` : '';
}

export default function EmployeesPage() {
  const { fields, toast, getOptionLabel } = useErp();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [nextSerial, setNextSerial] = useState(1);
  const [usernameEdited, setUsernameEdited] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [showPw, setShowPw] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profileModal, setProfileModal] = useState(null);
  const [resetModal, setResetModal] = useState(null);
  const [newTempPw, setNewTempPw] = useState('');
  const [emailModal, setEmailModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteReason, setDeleteReason] = useState('');

  const load = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(p), pageSize: '25' });
      if (search) qs.set('search', search);
      if (roleFilter) qs.set('role', roleFilter);
      if (statusFilter) qs.set('status', statusFilter);
      const res = await api.get(`/employees?${qs.toString()}`);
      setRows(res.data || []);
      setMeta(res.meta);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page, roleFilter, statusFilter]);

  const openCreate = async () => {
    setEditing(null);
    setUsernameEdited(false);
    setShowPw(true);
    setAvatarFile(null);
    setForm({ ...EMPTY_FORM, temporaryPassword: `in${nextSerial}` });
    setFormOpen(true);
    try {
      const res = await api.get('/employees/next-defaults');
      const serial = res.data?.nextSerial || 1;
      setNextSerial(serial);
      setForm((prev) => ({
        ...prev,
        temporaryPassword: res.data?.nextDefaultPassword || `in${serial}`,
        username: buildUsernameFromFirstName(prev.firstName, serial),
      }));
    } catch {
      /* fallback keeps current serial */
    }
  };

  const openEdit = (emp) => {
    const parts = (emp.fullName || '').trim().split(/\s+/);
    const fallbackFirst = parts[0] || '';
    const fallbackMiddle = parts.length > 2 ? parts.slice(1, -1).join(' ') : '';
    const fallbackLast = parts.length > 1 ? parts[parts.length - 1] : '';
    const empRole = emp.role || 'TELECALLING';
    const empDesig = emp.designationCode || (empRole === 'MARKETING' ? 'MARKETING_EXEC' : 'TELECALLING_EXEC');
    const empDept = emp.departmentCode || (empDesig === 'BDE' ? 'BUSINESS_DEV' : empRole === 'MARKETING' ? 'MARKETING' : 'TELECALLING');

    setEditing(emp);
    setUsernameEdited(true);
    setForm({
      ...EMPTY_FORM,
      firstName: emp.firstName || fallbackFirst,
      middleName: emp.middleName || fallbackMiddle,
      lastName: emp.lastName || fallbackLast,
      username: emp.username || '',
      email: emp.email || '',
      mobile: emp.mobile || '',
      alternativeMobile: emp.alternativeMobile || '',
      gender: emp.gender || '',
      dateOfBirth: emp.dateOfBirth ? emp.dateOfBirth.slice(0, 10) : '',
      departmentCode: empDept,
      designationCode: empDesig,
      role: empRole,
      dateOfJoining: emp.dateOfJoining ? emp.dateOfJoining.slice(0, 10) : '',
      country: emp.country || 'India',
      state: emp.state || '',
      district: emp.district || '',
      city: emp.city || '',
      postalCode: emp.postalCode || '',
      address: emp.address || '',
      status: emp.status || 'ACTIVE',
    });
    setAvatarFile(null);
    setFormOpen(true);
  };

  const updateNamePart = (key, val) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (!editing && !usernameEdited && key === 'firstName') {
        next.username = buildUsernameFromFirstName(next.firstName, nextSerial);
      }
      return next;
    });
  };

  const saveEmployee = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (editing && (k === 'username' || k === 'temporaryPassword')) return;
        if (v !== '' && v != null) fd.append(k, v);
      });
      if (avatarFile) fd.append('profileImage', avatarFile);

      if (editing) {
        await api.upload(`/employees/${editing.id}`, fd, 'PATCH');
        toast('Employee updated.', 'success');
      } else {
        const res = await api.upload('/employees', fd, 'POST');
        const ed = res.data?.emailDelivery;
        if (ed?.sent) {
          toast(`Employee created & welcome email sent to ${ed.to}!`, 'success');
        } else {
          toast(`Employee ${res.data?.employeeCode || ''} created!`, 'success');
        }
        if (ed) setEmailModal({ employee: res.data, emailDelivery: ed });
      }
      setFormOpen(false);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (emp) => {
    const next = emp.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.patch(`/employees/${emp.id}/status`, { status: next });
      toast(`Employee ${emp.employeeCode} is now ${next}.`, 'success');
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openProfile = async (emp) => {
    try {
      const res = await api.get(`/employees/${emp.id}`);
      setProfileModal(res.data);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openDelete = (emp) => {
    setDeleteModal(emp);
    setDeleteReason('');
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (!deleteModal) return;
    try {
      await api.del(`/employees/${deleteModal.id}`, { reason: deleteReason.trim() });
      toast(`Employee ${deleteModal.employeeCode} (${deleteModal.fullName}) moved to Trash.`, 'info');
      setDeleteModal(null);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const doResetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/employees/${resetModal.id}/reset-password`, { temporaryPassword: newTempPw });
      toast(`Temporary password reset for ${resetModal.employeeCode}. Forced change on next login.`, 'success');
      setResetModal(null);
      setNewTempPw('');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const depts = fields.department || [];
  const desigs = fields.designation || [];
  const teleDesigs = desigs.filter((d) =>
    ['TELECALLING_EXEC', 'SR_TELECALLER'].includes(d.code) || /tele/i.test(d.code) || /tele/i.test(d.label)
  );
  const mktDesigs = desigs.filter((d) =>
    !teleDesigs.some((t) => t.code === d.code)
  );
  const teleOptionsList = teleDesigs.length > 0 ? teleDesigs : [
    { code: 'TELECALLING_EXEC', label: 'Telecalling Executive' },
    { code: 'SR_TELECALLER', label: 'Senior Telecaller' },
  ];
  const mktOptionsList = mktDesigs.length > 0 ? mktDesigs : [
    { code: 'MARKETING_EXEC', label: 'Marketing Executive' },
    { code: 'DIGITAL_MARKETER', label: 'Digital Marketing Specialist' },
    { code: 'BDE', label: 'Business Development Executive (BDE)' },
  ];

  const availableStates = getStatesForCountry(form.country || 'India');
  const availableDistricts = getDistrictsForState(form.state);

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-filters">
            <div style={{ position: 'relative' }}>
              <input
                className="erp-input"
                style={{ width: 230, paddingLeft: 34 }}
                placeholder="Search name, ID, mobile…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1)}
              />
              <Search size={15} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--erp-dim)' }} />
            </div>
            <select className="erp-select" style={{ width: 150 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="TELECALLING">Telecalling</option>
              <option value="MARKETING">Marketing</option>
            </select>
            <select className="erp-select" style={{ width: 140 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => load(1)}>Filter</button>
          </div>
          <button type="button" className="erp-btn erp-btn--primary" onClick={openCreate}>
            <Plus size={16} /> Create Employee
          </button>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : rows.length === 0 ? (
          <EmptyState title="No employees created yet" subtitle="Create Telecalling or Marketing employees to assign Data Bank tokens." />
        ) : (
          <>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Role & Designation</th>
                    <th>Mobile</th>
                    <th>Work Progress</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((emp) => {
                    const pct = emp.stats?.assigned ? Math.round((emp.stats.completed / emp.stats.assigned) * 100) : 0;
                    return (
                      <tr key={emp.id}>
                        <td><strong>{emp.employeeCode}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{emp.fullName}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>{emp.email}</div>
                        </td>
                        <td><code>{emp.username}</code></td>
                        <td>
                          <StatusBadge status={emp.role} />
                          <div style={{ fontSize: 11, color: 'var(--erp-dim)', marginTop: 3, fontWeight: 500 }}>
                            {getOptionLabel('designation', emp.designationCode) || (emp.role === 'MARKETING' ? 'Marketing Executive' : 'Telecalling Executive')}
                          </div>
                        </td>
                        <td>{emp.mobile}</td>
                        <td>
                          <ProgressBar value={pct} label={`${emp.stats?.completed || 0}/${emp.stats?.assigned || 0} (${emp.stats?.tokens || 0} tokens)`} />
                        </td>
                        <td><StatusBadge status={emp.status} /></td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                            <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => openProfile(emp)}>View</button>
                            <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => openEdit(emp)}>Edit</button>
                            <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => { setResetModal(emp); setNewTempPw(''); }} title="Reset Password">
                              <KeyRound size={13} />
                            </button>
                            <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => toggleStatus(emp)} title={emp.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}>
                              <Power size={13} />
                            </button>
                            <button className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => navigate(`/erp/super-admin/tokens?employee=${emp.id}&role=${emp.role}`)} title="Assign Token">
                              <Ticket size={13} /> Assign
                            </button>
                            <button
                              className="erp-btn erp-btn--sm"
                              onClick={() => openDelete(emp)}
                              title="Move to Trash"
                              style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                color: '#dc2626',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 8px',
                              }}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPage={setPage} />
          </>
        )}
      </div>

      {/* Create / Edit Employee Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Employee — ${editing.employeeCode}` : 'Create Employee Account'}
        footer={
          <>
            <button type="button" className="erp-btn erp-btn--secondary" onClick={() => setFormOpen(false)}>Cancel</button>
            <button type="submit" form="emp-form" className="erp-btn erp-btn--primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Employee'}
            </button>
          </>
        }
      >
        <form id="emp-form" onSubmit={saveEmployee} className="erp-form-grid" autoComplete="off">
          <div className="erp-field">
            <label>First Name *</label>
            <input className="erp-input" required value={form.firstName} onChange={(e) => updateNamePart('firstName', e.target.value)} placeholder="First name" />
          </div>
          <div className="erp-field">
            <label>Middle Name <span style={{ fontWeight: 400, color: 'var(--erp-dim)' }}>(Optional)</span></label>
            <input className="erp-input" value={form.middleName} onChange={(e) => updateNamePart('middleName', e.target.value)} placeholder="Middle name (optional)" />
          </div>
          <div className="erp-field">
            <label>Last Name *</label>
            <input className="erp-input" required value={form.lastName} onChange={(e) => updateNamePart('lastName', e.target.value)} placeholder="Last name" />
          </div>
          {!editing && (
            <>
              <div className="erp-field">
                <label>Username * <span style={{ fontWeight: 400, color: 'var(--erp-dim)' }}>(auto: firstname + inn{nextSerial})</span></label>
                <input
                  className="erp-input"
                  name="new_emp_username"
                  autoComplete="off"
                  required
                  value={form.username}
                  onChange={(e) => {
                    const v = e.target.value;
                    setUsernameEdited(Boolean(v));
                    setForm({ ...form, username: v });
                  }}
                  placeholder={`e.g. naveeninn${nextSerial}`}
                />
              </div>
              <div className="erp-field">
                <label>Default Password * <span style={{ fontWeight: 400, color: 'var(--erp-dim)' }}>(auto: in1, in2…)</span></label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    name="new_emp_temp_pw"
                    autoComplete="new-password"
                    className="erp-input"
                    required
                    minLength={2}
                    value={form.temporaryPassword}
                    onChange={(e) => setForm({ ...form, temporaryPassword: e.target.value })}
                    placeholder="e.g. in1"
                  />
                  <button type="button" onClick={() => setShowPw((v) => !v)} style={{ position: 'absolute', right: 8, top: 10, background: 'none', border: 0, cursor: 'pointer', color: 'var(--erp-dim)' }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </>
          )}
          <div className="erp-field">
            <label>
              Role & Designation *
              {editing && (
                <span style={{ fontWeight: 400, fontSize: 11.5, color: 'var(--erp-dim)', marginLeft: 6 }}>
                  (Fixed Login Category · Locked)
                </span>
              )}
            </label>
            <select
              className="erp-select"
              required
              disabled={!!editing}
              value={`${form.role || 'TELECALLING'}__${form.designationCode || (form.role === 'MARKETING' ? 'MARKETING_EXEC' : 'TELECALLING_EXEC')}`}
              onChange={(e) => {
                const [newRole, newDesig] = e.target.value.split('__');
                const newDept = newDesig === 'BDE' ? 'BUSINESS_DEV' : newRole === 'MARKETING' ? 'MARKETING' : 'TELECALLING';
                setForm((prev) => ({
                  ...prev,
                  role: newRole,
                  designationCode: newDesig,
                  departmentCode: newDept,
                }));
              }}
              style={editing ? { background: 'var(--erp-surface-2)', cursor: 'not-allowed', opacity: 0.85 } : {}}
            >
              <optgroup label="Telecalling Department">
                {teleOptionsList.map((o) => (
                  <option key={`TELECALLING__${o.code}`} value={`TELECALLING__${o.code}`}>
                    Telecalling — {o.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Marketing Department">
                {mktOptionsList.map((o) => (
                  <option key={`MARKETING__${o.code}`} value={`MARKETING__${o.code}`}>
                    Marketing — {o.label}
                  </option>
                ))}
              </optgroup>
            </select>
            {editing ? (
              <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 4 }}>
                Role and designation are locked after employee creation to protect assigned token history.
              </div>
            ) : (
              <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 4 }}>
                Select role and designation. Automatically configures login permissions and token assignment workflow.
              </div>
            )}
          </div>
          <div className="erp-field">
            <label>Email *</label>
            <input type="email" className="erp-input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label style={{ marginTop: 6 }}>Send Mail <span style={{ fontWeight: 400, color: 'var(--erp-dim)' }}>(Default · Locked)</span></label>
            <input
              type="email"
              className="erp-input"
              value="innovexa.in@gmail.com"
              readOnly
              tabIndex={-1}
              aria-label="Send Mail (Default Locked)"
              style={{
                background: 'var(--erp-surface-2)',
                color: 'var(--erp-muted)',
                cursor: 'not-allowed',
                opacity: 0.9,
              }}
            />
          </div>
          <div className="erp-field">
            <label>Mobile *</label>
            <input className="erp-input" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          </div>
          <div className="erp-field">
            <label>Alternative Mobile</label>
            <input className="erp-input" value={form.alternativeMobile} onChange={(e) => setForm({ ...form, alternativeMobile: e.target.value })} />
          </div>
          <div className="erp-field">
            <label>Gender</label>
            <select className="erp-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="">Not specified</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="erp-field">
            <label>Date of Birth</label>
            <input type="date" className="erp-input" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
          </div>
          <div className="erp-field">
            <label>Date of Joining</label>
            <input type="date" className="erp-input" value={form.dateOfJoining} onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })} />
          </div>
          <div className="erp-field">
            <label>Status</label>
            <select className="erp-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div className="erp-field">
            <label>Profile Image (max 2MB)</label>
            <input type="file" accept="image/*" className="erp-input" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
          </div>
          <div className="erp-field">
            <label>Country *</label>
            <select
              className="erp-select"
              value={form.country || 'India'}
              onChange={(e) => {
                const nextC = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  country: nextC,
                  state: '',
                  district: '',
                }));
              }}
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="erp-field">
            <label>State *</label>
            <select
              className="erp-select"
              value={form.state || ''}
              onChange={(e) => {
                const nextS = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  state: nextS,
                  district: '',
                }));
              }}
            >
              <option value="">Select State</option>
              {availableStates.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
              {form.state && !availableStates.includes(form.state) && (
                <option value={form.state}>{form.state}</option>
              )}
            </select>
          </div>
          <div className="erp-field">
            <label>District *</label>
            <select
              className="erp-select"
              value={form.district || ''}
              disabled={!form.state}
              onChange={(e) => setForm((prev) => ({ ...prev, district: e.target.value }))}
            >
              <option value="">{form.state ? 'Select District' : 'Select State first'}</option>
              {availableDistricts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
              {form.district && !availableDistricts.includes(form.district) && (
                <option value={form.district}>{form.district}</option>
              )}
            </select>
          </div>
          <div className="erp-field">
            <label>Postal Code / Pincode</label>
            <input
              className="erp-input"
              value={form.postalCode || ''}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              placeholder="e.g. 500001"
            />
          </div>
          <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
            <label>Street Address / Door No. &amp; Locality</label>
            <textarea
              className="erp-textarea"
              rows={2}
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="House/Plot no., Street name, Landmark, Area"
            />
          </div>
        </form>
      </Modal>

      {/* Employee Profile Modal */}
      <Modal open={!!profileModal} onClose={() => setProfileModal(null)} title={`Employee Profile — ${profileModal?.employeeCode || ''}`} size="lg">
        {profileModal && (
          <>
            <div className="erp-grid-2">
              <div className="erp-card" style={{ padding: 14 }}>
                <h4 style={{ margin: '0 0 10px' }}>Personal & Employment</h4>
                <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                  <div><strong>Name:</strong> {profileModal.fullName}</div>
                  <div><strong>Email:</strong> {profileModal.email}</div>
                  <div><strong>Send Mail:</strong> {profileModal.senderEmail || 'innovexa.in@gmail.com'}</div>
                  <div><strong>Mobile:</strong> {profileModal.mobile} {profileModal.alternativeMobile ? `/ ${profileModal.alternativeMobile}` : ''}</div>
                  <div>
                    <strong>Role & Designation:</strong> <StatusBadge status={profileModal.role} />
                    <span style={{ marginLeft: 6, color: 'var(--erp-dim)' }}>
                      ({getOptionLabel('designation', profileModal.designationCode) || (profileModal.role === 'MARKETING' ? 'Marketing Executive' : 'Telecalling Executive')})
                    </span>
                  </div>
                  <div><strong>Joined:</strong> {fmtDate(profileModal.dateOfJoining)}</div>
                  <div>
                    <strong>Location:</strong> {[profileModal.district, profileModal.state, profileModal.country].filter(Boolean).join(', ') || '—'}
                  </div>
                  <div><strong>Address:</strong> {profileModal.address || '—'} {profileModal.postalCode ? `(${profileModal.postalCode})` : ''}</div>
                </div>
              </div>
              <div className="erp-card" style={{ padding: 14 }}>
                <h4 style={{ margin: '0 0 10px' }}>Login & Performance (Passwords never shown)</h4>
                <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                  <div><strong>Username:</strong> <code>{profileModal.loginInfo?.username}</code></div>
                  <div><strong>Last Login:</strong> {fmtDateTime(profileModal.loginInfo?.lastLoginAt)}</div>
                  <div><strong>Assigned Records:</strong> {profileModal.performance?.assigned} (Completed: {profileModal.performance?.completed}, Pending: {profileModal.performance?.pending})</div>
                  <div><strong>Calls Logged:</strong> {profileModal.performance?.callsCount} · <strong>Marketing Activities:</strong> {profileModal.performance?.marketingCount}</div>
                  <ProgressBar value={profileModal.performance?.completionRate || 0} label="Completion Rate" />
                </div>
              </div>
            </div>

            <div className="erp-card" style={{ padding: 14 }}>
              <h4 style={{ margin: '0 0 10px' }}>Assigned Tokens ({profileModal.tokens?.length || 0})</h4>
              {(profileModal.tokens || []).length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--erp-dim)' }}>No active tokens assigned.</div>
              ) : (
                <div className="erp-table-wrap">
                  <table className="erp-table">
                    <thead><tr><th>Token</th><th>Records</th><th>Completed</th><th>Pending</th><th>Status</th></tr></thead>
                    <tbody>
                      {profileModal.tokens.map((t) => (
                        <tr key={t._id}>
                          <td><strong>{t.tokenNo}</strong></td>
                          <td>{t.totalRecords}</td>
                          <td>{t.completedRecords}</td>
                          <td>{t.pendingRecords}</td>
                          <td><StatusBadge status={t.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={!!resetModal}
        onClose={() => setResetModal(null)}
        title={`Reset Password — ${resetModal?.employeeCode || ''}`}
        size="sm"
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setResetModal(null)}>Cancel</button>
            <button type="submit" form="reset-pw-form" className="erp-btn erp-btn--primary">Set Temporary Password</button>
          </>
        }
      >
        <form id="reset-pw-form" onSubmit={doResetPassword} style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--erp-muted)' }}>
            Set a new temporary password for <strong>{resetModal?.fullName}</strong>. Active sessions will be revoked and the employee must change password on next login.
          </p>
          <div className="erp-field">
            <label>New Temporary Password *</label>
            <input type="password" className="erp-input" required minLength={6} value={newTempPw} onChange={(e) => setNewTempPw(e.target.value)} />
          </div>
        </form>
      </Modal>

      {/* Delete / Move to Trash Modal */}
      <Modal
        open={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title={`Move to Trash — ${deleteModal?.employeeCode || ''}`}
        size="sm"
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setDeleteModal(null)}>Cancel</button>
            <button type="submit" form="delete-emp-form" className="erp-btn" style={{ background: '#dc2626', color: '#fff', border: '1px solid #b91c1c' }}>
              <Trash2 size={14} /> Move to Trash
            </button>
          </>
        }
      >
        <form id="delete-emp-form" onSubmit={confirmDelete} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', padding: '12px 14px', borderRadius: 10 }}>
            <AlertTriangle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13, color: 'var(--erp-text)', lineHeight: 1.5 }}>
              Are you sure you want to delete <strong>{deleteModal?.fullName}</strong> (<code>{deleteModal?.employeeCode}</code>)?
              <div style={{ marginTop: 4, fontSize: 12, color: 'var(--erp-dim)' }}>
                This employee will be deactivated and moved to <strong>Trash</strong>. You can retrieve it anytime from Trash or Removed Log, or permanently delete it.
              </div>
            </div>
          </div>

          <div className="erp-field">
            <label>Reason for Deletion (Why)</label>
            <input
              className="erp-input"
              placeholder="e.g. Resigned, Role changed, Testing account..."
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              autoFocus
            />
          </div>
        </form>
      </Modal>
      {/* Welcome Email Delivery & Preview Modal */}
      <Modal
        open={!!emailModal}
        onClose={() => setEmailModal(null)}
        title={`Employee Created — Welcome Email (${emailModal?.employee?.employeeCode || ''})`}
        footer={
          <>
            <button
              type="button"
              className="erp-btn erp-btn--secondary"
              onClick={() => {
                navigator.clipboard?.writeText(emailModal?.emailDelivery?.text || '');
                toast('Email content copied to clipboard.', 'success');
              }}
            >
              <Copy size={14} /> Copy Email
            </button>
            {emailModal?.emailDelivery?.gmailUrl && (
              <a
                className="erp-btn erp-btn--secondary"
                href={emailModal.emailDelivery.gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Mail size={14} /> Open in Gmail
              </a>
            )}
            {emailModal?.emailDelivery?.mailtoUrl && (
              <a className="erp-btn erp-btn--primary" href={emailModal.emailDelivery.mailtoUrl}>
                <Mail size={14} /> Open Mail App
              </a>
            )}
            <button type="button" className="erp-btn erp-btn--secondary" onClick={() => setEmailModal(null)}>
              Done
            </button>
          </>
        }
      >
        {emailModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                fontSize: 13,
                background: emailModal.emailDelivery.sent ? 'rgba(16,185,129,.14)' : 'rgba(245,158,11,.14)',
                border: `1px solid ${emailModal.emailDelivery.sent ? 'rgba(16,185,129,.4)' : 'rgba(245,158,11,.45)'}`,
              }}
            >
              <strong>{emailModal.emailDelivery.sent ? 'Email Sent Automatically' : 'Employee Stored — Email Ready'}</strong>
              <div style={{ marginTop: 3 }}>{emailModal.emailDelivery.message}</div>
            </div>

            <div className="erp-card" style={{ padding: 14, fontSize: 13, display: 'grid', gap: 6 }}>
              <div><strong>From:</strong> {emailModal.emailDelivery.from}</div>
              <div><strong>To:</strong> {emailModal.emailDelivery.to}</div>
              <div><strong>Subject:</strong> {emailModal.emailDelivery.subject}</div>
            </div>

            <div className="erp-field">
              <label>Email Content</label>
              <textarea
                className="erp-textarea"
                rows={12}
                readOnly
                value={emailModal.emailDelivery.text}
                style={{ fontFamily: 'monospace', fontSize: 12.5, lineHeight: 1.55 }}
              />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
