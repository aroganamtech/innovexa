import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Download, KeyRound, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  Modal,
  Pagination,
  SkeletonRows,
  StatusBadge,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

// ==================== FIELDS MANAGEMENT (Section 14) ====================
export function FieldsPage() {
  const { toast, refreshFields } = useErp();
  const [fields, setFields] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optForm, setOptForm] = useState({ label: '', code: '', color: '#3b82f6', isDefault: false });
  const [newFieldOpen, setNewFieldOpen] = useState(false);
  const [newField, setNewField] = useState({ name: '', key: '', description: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/fields?includeDisabled=true');
      const list = res.data || [];
      setFields(list);
      setSelected((prev) => list.find((f) => f.id === prev?.id) || list[0] || null);
      await refreshFields();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addOption = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await api.post(`/fields/${selected.id}/options`, optForm);
      toast(`Option "${optForm.label}" added.`, 'success');
      setOptForm({ label: '', code: '', color: '#3b82f6', isDefault: false });
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const toggleOption = async (opt) => {
    try {
      await api.patch(`/fields/${selected.id}/options/${opt._id}`, { isActive: !opt.isActive });
      toast(`Option "${opt.label}" ${opt.isActive ? 'disabled' : 'enabled'}.`, 'success');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const renameOption = async (opt) => {
    const label = window.prompt('Rename option label (internal code stays stable):', opt.label);
    if (!label || label.trim() === opt.label) return;
    try {
      await api.patch(`/fields/${selected.id}/options/${opt._id}`, { label: label.trim() });
      toast('Option renamed.', 'success');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const deleteOption = async (opt) => {
    if (!window.confirm(`Delete unused option "${opt.label}"?`)) return;
    try {
      await api.del(`/fields/${selected.id}/options/${opt._id}`);
      toast('Option deleted.', 'success');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const createField = async (e) => {
    e.preventDefault();
    try {
      await api.post('/fields', newField);
      toast(`Field "${newField.name}" created.`, 'success');
      setNewFieldOpen(false);
      setNewField({ name: '', key: '', description: '' });
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (loading && !fields.length) return <div className="erp-card"><SkeletonRows /></div>;

  return (
    <>
      <div className="erp-grid-2" style={{ gridTemplateColumns: 'minmax(240px, 300px) 1fr' }}>
        <div className="erp-card" style={{ padding: 14 }}>
          <div className="erp-card__head">
            <h2 className="erp-card__title">Dropdown Categories ({fields.length})</h2>
            <button type="button" className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => setNewFieldOpen(true)}>
              <Plus size={14} /> Add
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {fields.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelected(f)}
                style={{
                  textAlign: 'left',
                  padding: '9px 12px',
                  borderRadius: 9,
                  border: `1px solid ${selected?.id === f.id ? 'var(--erp-primary)' : 'var(--erp-border)'}`,
                  background: selected?.id === f.id ? 'rgba(37,99,235,.1)' : 'var(--erp-surface-2)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <strong style={{ fontSize: 13, color: 'var(--erp-text)' }}>{f.name}</strong>
                <span style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>{f.options?.length || 0}</span>
              </button>
            ))}
          </div>
        </div>

        {selected && (
          <div className="erp-card">
            <div className="erp-card__head">
              <div>
                <h2 className="erp-card__title">{selected.name} (<code>{selected.key}</code>)</h2>
                <div style={{ fontSize: 12, color: 'var(--erp-dim)' }}>
                  Stable internal codes keep business logic safe when labels are renamed. Protected options cannot be disabled or deleted.
                </div>
              </div>
            </div>

            <form onSubmit={addOption} className="erp-filters" style={{ marginBottom: 14 }}>
              <input className="erp-input" style={{ width: 210 }} required placeholder="New option label…" value={optForm.label} onChange={(e) => setOptForm({ ...optForm, label: e.target.value })} />
              <input className="erp-input" style={{ width: 150 }} placeholder="Code (auto)" value={optForm.code} onChange={(e) => setOptForm({ ...optForm, code: e.target.value })} />
              <input type="color" value={optForm.color} onChange={(e) => setOptForm({ ...optForm, color: e.target.value })} style={{ width: 38, height: 36, borderRadius: 8, border: '1px solid var(--erp-border)' }} />
              <button type="submit" className="erp-btn erp-btn--primary erp-btn--sm"><Plus size={14} /> Add Option</button>
            </form>

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead><tr><th>Order</th><th>Label</th><th>Stable Code</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {(selected.options || []).map((opt) => (
                    <tr key={opt._id}>
                      <td>{opt.sortOrder}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                          <span style={{ width: 10, height: 10, borderRadius: '50%', background: opt.color || '#3b82f6' }} />
                          {opt.label}
                        </span>
                        {opt.isSystemProtected && <span style={{ marginLeft: 8 }}><StatusBadge status="CONFIRMED" label="System Protected" /></span>}
                      </td>
                      <td><code>{opt.code}</code></td>
                      <td><StatusBadge status={opt.isActive ? 'ACTIVE' : 'INACTIVE'} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => renameOption(opt)}>Rename</button>
                          {!opt.isSystemProtected && (
                            <>
                              <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => toggleOption(opt)}>
                                {opt.isActive ? 'Disable' : 'Enable'}
                              </button>
                              <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => deleteOption(opt)} title="Delete if unused">
                                <Trash2 size={13} color="#ef4444" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={newFieldOpen}
        onClose={() => setNewFieldOpen(false)}
        title="Add Dynamic Field Category"
        size="sm"
        footer={<><button className="erp-btn erp-btn--secondary" onClick={() => setNewFieldOpen(false)}>Cancel</button><button type="submit" form="add-field-form" className="erp-btn erp-btn--primary">Create Field</button></>}
      >
        <form id="add-field-form" onSubmit={createField} style={{ display: 'grid', gap: 12 }}>
          <div className="erp-field"><label>Field Name *</label><input className="erp-input" required value={newField.name} onChange={(e) => setNewField({ ...newField, name: e.target.value, key: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') })} /></div>
          <div className="erp-field"><label>Internal Key *</label><input className="erp-input" required value={newField.key} onChange={(e) => setNewField({ ...newField, key: e.target.value })} /></div>
          <div className="erp-field"><label>Description</label><input className="erp-input" value={newField.description} onChange={(e) => setNewField({ ...newField, description: e.target.value })} /></div>
        </form>
      </Modal>
    </>
  );
}

// ==================== REPORTS & ANALYTICS (Section 15) ====================
export function ReportsPage() {
  const { toast } = useErp();
  const [type, setType] = useState('employees');
  const [range, setRange] = useState('all');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const buildQs = (fmt = '') => {
    const qs = new URLSearchParams();
    if (range !== 'all') qs.set('range', range);
    if (fmt) qs.set('format', fmt);
    const s = qs.toString();
    return s ? `?${s}` : '';
  };

  useEffect(() => {
    setLoading(true);
    api
      .get(`/reports/${type}${buildQs()}`)
      .then((res) => setRows(res.data || []))
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [type, range]);

  const cols = rows.length ? Object.keys(rows[0]) : [];

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-tabs" style={{ borderBottom: 0, paddingBottom: 0 }}>
            {[
              ['employees', 'Employee Report'],
              ['telecalling', 'Telecalling Report'],
              ['marketing', 'Marketing Report'],
              ['tokens', 'Token Report'],
              ['clients', 'Client Report'],
            ].map(([k, lbl]) => (
              <button key={k} type="button" className={`erp-tab${type === k ? ' is-active' : ''}`} onClick={() => setType(k)}>
                {lbl}
              </button>
            ))}
          </div>

          <div className="erp-filters">
            <select className="erp-select" style={{ width: 150 }} value={range} onChange={(e) => setRange(e.target.value)}>
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="month">This Month</option>
            </select>
            <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => api.download(`/reports/${type}${buildQs('xlsx')}`, `${type}-report.xlsx`).catch((e) => toast(e.message, 'error'))}>
              <Download size={14} /> Excel
            </button>
            <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => api.download(`/reports/${type}${buildQs('csv')}`, `${type}-report.csv`).catch((e) => toast(e.message, 'error'))}>
              <Download size={14} /> CSV
            </button>
            <button type="button" className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => api.download(`/reports/${type}${buildQs('pdf')}`, `${type}-report.pdf`).catch((e) => toast(e.message, 'error'))}>
              <Download size={14} /> PDF
            </button>
          </div>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : rows.length === 0 ? (
          <EmptyState title="No report data for selected filters" subtitle="All reports read live MongoDB records." />
        ) : (
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c] ?? '—')}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// ==================== NOTIFICATIONS (Section 16) ====================
export function NotificationsPage() {
  const { toast, setUnreadNotifications } = useErp();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications?pageSize=50');
      setItems(res.data?.items || []);
      setUnreadNotifications(res.data?.unreadCount || 0);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (n) => {
    try {
      if (!n.isRead) await api.patch(`/notifications/${n._id}/read`);
      if (n.link) navigate(n.link);
      else load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const markAll = async () => {
    try {
      await api.post('/notifications/read-all');
      toast('All notifications marked as read.', 'success');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="erp-card">
      <div className="erp-card__head">
        <h2 className="erp-card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Bell size={18} /> Notifications</h2>
        <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={markAll}>
          <CheckCheck size={14} /> Mark All Read
        </button>
      </div>
      {loading ? (
        <SkeletonRows />
      ) : items.length === 0 ? (
        <EmptyState title="No notifications yet" subtitle="Alerts for token assignments, completions, interested clients, references and overdue follow-ups appear here." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map((n) => (
            <div
              key={n._id}
              onClick={() => markRead(n)}
              style={{
                padding: 14,
                borderRadius: 11,
                border: `1px solid ${n.isRead ? 'var(--erp-border)' : 'var(--erp-primary)'}`,
                background: n.isRead ? 'var(--erp-surface-2)' : 'rgba(37,99,235,.08)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{n.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--erp-muted)', marginTop: 2 }}>{n.message}</div>
                <div style={{ fontSize: 11, color: 'var(--erp-dim)', marginTop: 4 }}>{fmtDateTime(n.createdAt)}</div>
              </div>
              {!n.isRead && <StatusBadge status="NEW" label="Unread" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== ACTIVITY LOGS / AUDIT TRAIL (Section 17) ====================
export function ActivityLogsPage() {
  const { toast } = useErp();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [moduleFilter, setModuleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(p), pageSize: '25' });
      if (moduleFilter) qs.set('module', moduleFilter);
      const res = await api.get(`/activity-logs?${qs.toString()}`);
      setItems(res.data || []);
      setMeta(res.meta);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page, moduleFilter]);

  return (
    <div className="erp-card">
      <div className="erp-card__head">
        <h2 className="erp-card__title">Activity Logs & Append-Only Audit Trail</h2>
        <select className="erp-select" style={{ width: 170 }} value={moduleFilter} onChange={(e) => { setModuleFilter(e.target.value); setPage(1); }}>
          <option value="">All Modules</option>
          {['auth', 'employees', 'roles', 'databank', 'tokens', 'telecalling', 'marketing', 'clients', 'followups', 'references', 'fields', 'reports', 'settings'].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <SkeletonRows />
      ) : items.length === 0 ? (
        <EmptyState title="No audit logs found" />
      ) : (
        <>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead><tr><th>Activity ID</th><th>Timestamp</th><th>User</th><th>Module</th><th>Action</th><th>Description</th><th>IP</th></tr></thead>
              <tbody>
                {items.map((l) => (
                  <tr key={l._id}>
                    <td><code>{l.activityCode}</code></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDateTime(l.createdAt)}</td>
                    <td><strong>{l.username}</strong> <span style={{ fontSize: 11, color: 'var(--erp-dim)' }}>({l.userRole})</span></td>
                    <td><StatusBadge status={l.module?.toUpperCase()} label={l.module} /></td>
                    <td><StatusBadge status={l.action} /></td>
                    <td>{l.description}</td>
                    <td style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>{l.ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}

// ==================== SETTINGS & PROFILE ====================
export function SettingsPage() {
  const { toast } = useErp();
  const navigate = useNavigate();
  const [settings, setSettings] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings').then((res) => setSettings(res.data || [])).catch((err) => toast(err.message, 'error'));
  }, []);

  const saveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/settings', { updates: settings.map((s) => ({ key: s.key, value: s.value })) });
      toast('Application settings saved.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="erp-card">
      <div className="erp-card__head">
        <h2 className="erp-card__title">Application Settings</h2>
        <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => navigate('/erp/change-password')}>
          <KeyRound size={14} /> Change My Password
        </button>
      </div>
      <form onSubmit={saveAll} className="erp-form-grid">
        {settings.map((s, idx) => (
          <div key={s.key} className="erp-field">
            <label>{s.description || s.key}</label>
            <input
              className="erp-input"
              value={String(s.value ?? '')}
              onChange={(e) => setSettings((prev) => prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))}
            />
          </div>
        ))}
        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="erp-btn erp-btn--primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProfilePage() {
  const { user, employee, refreshAuth, toast } = useErp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: employee?.fullName || '',
    mobile: employee?.mobile || '',
    alternativeMobile: employee?.alternativeMobile || '',
    address: employee?.address || '',
  });
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/profile', form);
      await refreshAuth();
      toast('Profile updated.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="erp-card">
      <div className="erp-card__head">
        <h2 className="erp-card__title">My Profile — {employee?.employeeCode || user?.username}</h2>
        <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => navigate('/erp/change-password')}>
          <KeyRound size={14} /> Change Password
        </button>
      </div>
      <form onSubmit={saveProfile} className="erp-form-grid">
        <div className="erp-field"><label>Username</label><input className="erp-input" readOnly value={user?.username || ''} /></div>
        <div className="erp-field"><label>Role</label><input className="erp-input" readOnly value={user?.role || ''} /></div>
        <div className="erp-field"><label>Full Name</label><input className="erp-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
        <div className="erp-field"><label>Mobile</label><input className="erp-input" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
        <div className="erp-field"><label>Alternative Mobile</label><input className="erp-input" value={form.alternativeMobile} onChange={(e) => setForm({ ...form, alternativeMobile: e.target.value })} /></div>
        <div className="erp-field" style={{ gridColumn: '1 / -1' }}><label>Address</label><textarea className="erp-textarea" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="erp-btn erp-btn--primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving…' : 'Update Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
