import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRightLeft, Ban, ExternalLink, MessageCircle, Phone, Plus, Search, Ticket } from 'lucide-react';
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

export default function TokensPage() {
  const { user, fields, toast } = useErp();
  const isSuper = user?.role === 'SUPER_ADMIN';
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [tokens, setTokens] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Generate & Assign modal
  const [genOpen, setGenOpen] = useState(false);
  const [nextTokenNo, setNextTokenNo] = useState('');
  const [employees, setEmployees] = useState([]);
  const [availableCompanies, setAvailableCompanies] = useState([]);
  const [compSearch, setCompSearch] = useState('');
  const [genForm, setGenForm] = useState({
    role: params.get('role') || 'TELECALLING',
    employeeId: params.get('employee') || '',
    assignmentName: '',
    deadline: '',
    priority: 'MEDIUM',
    instructions: '',
    companyIds: [],
  });
  const [saving, setSaving] = useState(false);

  // Detail & Reassign modals
  const [detail, setDetail] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);
  const [reassignForm, setReassignForm] = useState({ newEmployeeId: '', reason: '' });

  const load = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(p), pageSize: '25' });
      if (statusFilter) qs.set('status', statusFilter);
      if (roleFilter) qs.set('role', roleFilter);
      const res = await api.get(`/tokens?${qs.toString()}`);
      setTokens(res.data || []);
      setMeta(res.meta);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page, statusFilter, roleFilter]);

  useEffect(() => {
    if (isSuper && params.get('employee')) {
      openGenerateModal(params.get('role') || 'TELECALLING', params.get('employee'));
    }
  }, []);

  const loadAvailableForRole = async (roleVal, searchVal = '') => {
    try {
      const [empRes, compRes] = await Promise.all([
        api.get(`/employees?role=${roleVal}&status=ACTIVE&pageSize=100`),
        api.get(`/data-bank?availableForRole=${roleVal}&pageSize=1000&sortBy=dataCode&sortDir=asc${searchVal ? `&search=${encodeURIComponent(searchVal)}` : ''}`),
      ]);
      setEmployees(empRes.data || []);
      setAvailableCompanies(compRes.data || []);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openGenerateModal = async (initRole = 'TELECALLING', initEmp = '') => {
    setGenOpen(true);
    setCompSearch('');
    setGenForm({
      role: initRole,
      employeeId: initEmp,
      assignmentName: '',
      deadline: '',
      priority: 'MEDIUM',
      instructions: '',
      companyIds: [],
    });
    try {
      const nRes = await api.get('/tokens/next-number');
      setNextTokenNo(nRes.data.nextTokenNo);
    } catch { /* ignore */ }
    await loadAvailableForRole(initRole);
  };

  const toggleCompany = (id) => {
    setGenForm((f) => ({
      ...f,
      companyIds: f.companyIds.includes(id) ? f.companyIds.filter((x) => x !== id) : [...f.companyIds, id],
    }));
  };

  const toggleSelectAll = () => {
    const ids = availableCompanies.map((c) => c.id);
    const allSelected = ids.length > 0 && ids.every((id) => genForm.companyIds.includes(id));
    setGenForm((f) => ({ ...f, companyIds: allSelected ? [] : ids }));
  };

  const selectBatch = (num) => {
    const ids = availableCompanies.slice(0, num).map((c) => c.id);
    setGenForm((f) => ({ ...f, companyIds: ids }));
  };

  const clearSelection = () => {
    setGenForm((f) => ({ ...f, companyIds: [] }));
  };

  const submitGenerate = async (e) => {
    e.preventDefault();
    if (!genForm.employeeId) return toast('Please select an employee.', 'warn');
    if (!genForm.companyIds.length) return toast('Select at least one company record.', 'warn');
    setSaving(true);
    try {
      const res = await api.post('/tokens', genForm);
      toast(`Generated & assigned token ${res.data.tokenNo} (${genForm.companyIds.length} records).`, 'success');
      setGenOpen(false);
      load(1);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (tk) => {
    try {
      const res = await api.get(`/tokens/${tk.id}`);
      setDetail(res.data);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openReassign = async (tk) => {
    setReassignTarget(tk);
    setReassignForm({ newEmployeeId: '', reason: '' });
    try {
      const empRes = await api.get(`/employees?role=${tk.roleType}&status=ACTIVE&pageSize=100`);
      setEmployees((empRes.data || []).filter((e) => e.id !== tk.employee?._id));
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const submitReassign = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tokens/${reassignTarget.id}/reassign`, reassignForm);
      toast(`Token ${reassignTarget.tokenNo} reassigned.`, 'success');
      setReassignTarget(null);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const cancelToken = async (tk) => {
    const reason = window.prompt(`Cancel token ${tk.tokenNo}? Enter reason:`, 'Cancelled by Super Admin');
    if (reason === null) return;
    try {
      await api.post(`/tokens/${tk.id}/cancel`, { reason });
      toast(`Token ${tk.tokenNo} cancelled (number will never be reused).`, 'warn');
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openWorkPath = (tk) => {
    const base = user.role === 'TELECALLING' ? '/erp/telecalling/work' : '/erp/marketing/work';
    navigate(`${base}?token=${tk.id}`);
  };

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-filters">
            {isSuper && (
              <select className="erp-select" style={{ width: 150 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="">All Roles</option>
                <option value="TELECALLING">Telecalling</option>
                <option value="MARKETING">Marketing</option>
              </select>
            )}
            <select className="erp-select" style={{ width: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              {['ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'PENDING', 'REASSIGNED', 'CANCELLED'].map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
          {isSuper && (
            <button type="button" className="erp-btn erp-btn--primary" onClick={() => openGenerateModal()}>
              <Plus size={16} /> Generate & Assign Token
            </button>
          )}
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : tokens.length === 0 ? (
          <EmptyState
            title="No tokens found"
            subtitle={isSuper ? 'Generate a token to bundle Data Bank records for Telecalling or Marketing employees.' : 'Your Super Admin has not assigned any tokens to you yet.'}
          />
        ) : (
          <>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Employee</th>
                    <th>Role</th>
                    <th>Records</th>
                    <th>Completed</th>
                    <th>Pending</th>
                    <th>Progress</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <strong style={{ color: 'var(--erp-primary)' }}>{t.tokenNo}</strong>
                        {t.assignmentName && <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>{t.assignmentName}</div>}
                      </td>
                      <td>
                        {t.employee ? (
                          <div>
                            <div style={{ fontWeight: 600 }}>
                              {t.employee.fullName}
                              {t.employee.isRemoved && (
                                <span style={{ fontSize: 10.5, color: '#ef4444', marginLeft: 5, fontWeight: 500 }}>(Removed)</span>
                              )}
                            </div>
                            {t.employee.employeeCode && (
                              <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', fontFamily: 'ui-monospace, monospace', fontWeight: 600 }}>
                                {t.employee.employeeCode}
                              </div>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td><StatusBadge status={t.roleType} /></td>
                      <td><strong>{t.totalRecords}</strong></td>
                      <td style={{ color: '#10b981', fontWeight: 600 }}>{t.completedRecords}</td>
                      <td style={{ color: '#f59e0b', fontWeight: 600 }}>{t.pendingRecords}</td>
                      <td><ProgressBar value={t.progress} label={`${t.completedRecords}/${t.totalRecords}`} /></td>
                      <td>{fmtDate(t.deadline)}</td>
                      <td><StatusBadge status={t.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => openDetail(t)}>View</button>
                          {!isSuper && t.status !== 'CANCELLED' && (
                            <button className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => openWorkPath(t)}>Work</button>
                          )}
                          {isSuper && t.status !== 'CANCELLED' && t.status !== 'COMPLETED' && (
                            <>
                              <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => openReassign(t)} title="Reassign">
                                <ArrowRightLeft size={13} />
                              </button>
                              <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => cancelToken(t)} title="Cancel Token">
                                <Ban size={13} color="#ef4444" />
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
            <Pagination meta={meta} onPage={setPage} />
          </>
        )}
      </div>

      {/* Generate & Assign Token Modal */}
      <Modal
        open={genOpen}
        onClose={() => setGenOpen(false)}
        title="Token Management — Generate & Assign"
        size="xl"
        footer={
          <>
            <button type="button" className="erp-btn erp-btn--secondary" onClick={() => setGenOpen(false)}>Cancel</button>
            <button type="submit" form="gen-token-form" className="erp-btn erp-btn--primary" disabled={saving}>
              <Ticket size={15} /> {saving ? 'Generating…' : `Generate & Assign (${genForm.companyIds.length} selected)`}
            </button>
          </>
        }
      >
        <form id="gen-token-form" onSubmit={submitGenerate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="erp-form-grid">
            <div className="erp-field">
              <label>1. Employee Role *</label>
              <select
                className="erp-select"
                value={genForm.role}
                onChange={(e) => {
                  const r = e.target.value;
                  setGenForm({ ...genForm, role: r, employeeId: '', companyIds: [] });
                  loadAvailableForRole(r, compSearch);
                }}
              >
                <option value="TELECALLING">Telecalling</option>
                <option value="MARKETING">Marketing</option>
              </select>
            </div>
            <div className="erp-field">
              <label>2. Select Employee *</label>
              <select className="erp-select" required value={genForm.employeeId} onChange={(e) => setGenForm({ ...genForm, employeeId: e.target.value })}>
                <option value="">Choose Employee</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>)}
              </select>
            </div>
            <div className="erp-field">
              <label>Next Token Number (Auto)</label>
              <input className="erp-input" readOnly value={nextTokenNo || 'IN-001-...'} style={{ fontWeight: 700, color: 'var(--erp-primary)' }} />
            </div>
          </div>

          <div className="erp-form-grid">
            <div className="erp-field">
              <label>Assignment Name</label>
              <input className="erp-input" placeholder="e.g. Hyderabad IT Outreach Batch 1" value={genForm.assignmentName} onChange={(e) => setGenForm({ ...genForm, assignmentName: e.target.value })} />
            </div>
            <div className="erp-field">
              <label>Deadline</label>
              <input type="date" className="erp-input" value={genForm.deadline} onChange={(e) => setGenForm({ ...genForm, deadline: e.target.value })} />
            </div>
            <div className="erp-field">
              <label>Priority</label>
              <select className="erp-select" value={genForm.priority} onChange={(e) => setGenForm({ ...genForm, priority: e.target.value })}>
                {(fields.priority || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="erp-field">
            <label>Instructions for Employee</label>
            <input className="erp-input" placeholder="e.g. Call before 5 PM, focus on web/AI automation requirements" value={genForm.instructions} onChange={(e) => setGenForm({ ...genForm, instructions: e.target.value })} />
          </div>

          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 13.5, color: 'var(--erp-text)' }}>
                    3. Select Available Company Records ({genForm.companyIds.length} of {availableCompanies.length} selected)
                  </strong>
                  <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 2 }}>
                    Click rows or checkboxes to select records to include in this token assignment.
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--erp-dim)' }} />
                    <input
                      className="erp-input"
                      style={{ paddingLeft: 30, width: 220, height: 34, fontSize: 12.5 }}
                      placeholder="Search company, phone..."
                      value={compSearch}
                      onChange={(e) => setCompSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          loadAvailableForRole(genForm.role, compSearch);
                        }
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="erp-btn erp-btn--secondary erp-btn--sm"
                    onClick={() => loadAvailableForRole(genForm.role, compSearch)}
                    style={{ height: 34 }}
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* Batch selection shortcuts */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, background: 'var(--erp-bg, #f8fafc)', padding: '6px 12px', borderRadius: 8, border: '1px solid var(--erp-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--erp-dim)' }}>Quick Select:</span>
                  <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => selectBatch(25)}>+25</button>
                  <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => selectBatch(50)}>+50</button>
                  <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => selectBatch(100)}>+100</button>
                  <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={toggleSelectAll}>
                    Select All ({availableCompanies.length})
                  </button>
                </div>

                {genForm.companyIds.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--erp-primary)' }}>
                      {genForm.companyIds.length} record{genForm.companyIds.length > 1 ? 's' : ''} selected
                    </span>
                    <button
                      type="button"
                      className="erp-btn erp-btn--secondary erp-btn--sm"
                      onClick={clearSelection}
                      style={{ color: 'var(--erp-danger, #ef4444)' }}
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="erp-table-wrap" style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid var(--erp-border)', borderRadius: 8 }}>
              <table className="erp-table" style={{ fontSize: 12 }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--erp-surface)' }}>
                  <tr>
                    <th style={{ width: 36, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={availableCompanies.length > 0 && availableCompanies.every((c) => genForm.companyIds.includes(c.id))}
                        onChange={toggleSelectAll}
                        title="Toggle select all"
                      />
                    </th>
                    <th style={{ whiteSpace: 'nowrap', width: 95 }}>Data ID</th>
                    <th>Company</th>
                    <th>Phone</th>
                    <th>WhatsApp</th>
                    <th>Email</th>
                    <th>Website</th>
                    <th>Source</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {availableCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: 'var(--erp-dim)' }}>
                        No unassigned records found{compSearch ? ` matching "${compSearch}"` : ''} for {genForm.role}.
                      </td>
                    </tr>
                  ) : (
                    availableCompanies.map((c) => {
                      const isSelected = genForm.companyIds.includes(c.id);
                      return (
                        <tr
                          key={c.id}
                          onClick={() => toggleCompany(c.id)}
                          style={{
                            cursor: 'pointer',
                            background: isSelected ? 'rgba(99, 102, 241, 0.05)' : undefined,
                          }}
                        >
                          <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleCompany(c.id)}
                            />
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 8px',
                                borderRadius: 6,
                                background: 'rgba(99, 102, 241, 0.08)',
                                border: '1px solid rgba(99, 102, 241, 0.25)',
                                color: 'var(--erp-primary)',
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                fontWeight: 700,
                                fontSize: 11.5,
                                letterSpacing: '0.03em',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {c.dataCode}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600, color: 'var(--erp-text)' }}>{c.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--erp-dim)', marginTop: 2, maxWidth: 260, whiteSpace: 'normal', lineHeight: 1.3 }}>
                              {c.address || [c.district, c.city, c.state].filter(Boolean).join(', ') || '—'}
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {c.primaryPhone ? (
                              <div>
                                <a
                                  href={`tel:${c.primaryPhone}`}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{
                                    color: 'var(--erp-text)',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    fontSize: 12,
                                  }}
                                >
                                  <Phone size={11} style={{ color: 'var(--erp-primary)' }} />
                                  {c.primaryPhone}
                                </a>
                                {c.secondaryPhone && (
                                  <div style={{ fontSize: 10.5, color: 'var(--erp-dim)' }}>
                                    Alt: {c.secondaryPhone}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span style={{ color: 'var(--erp-dim)' }}>—</span>
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {c.whatsappNumber ? (
                              <a
                                href={`https://wa.me/${c.whatsappNumber.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  color: '#10b981',
                                  fontWeight: 500,
                                  textDecoration: 'none',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  fontSize: 12,
                                }}
                                title="Open WhatsApp chat"
                              >
                                <MessageCircle size={12} color="#10b981" />
                                {c.whatsappNumber}
                              </a>
                            ) : (
                              <span style={{ color: 'var(--erp-dim)' }}>—</span>
                            )}
                          </td>
                          <td>
                            {c.email ? (
                              <a
                                href={`mailto:${c.email}`}
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  color: 'var(--erp-text)',
                                  textDecoration: 'none',
                                  fontSize: 11.5,
                                  display: 'block',
                                  maxWidth: 160,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                                title={c.email}
                              >
                                {c.email}
                              </a>
                            ) : (
                              <span style={{ color: 'var(--erp-dim)' }}>—</span>
                            )}
                          </td>
                          <td>
                            {c.website ? (
                              <a
                                href={c.website.startsWith('http') ? c.website : `https://${c.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  color: 'var(--erp-primary)',
                                  textDecoration: 'none',
                                  fontWeight: 500,
                                  fontSize: 11.5,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 3,
                                  maxWidth: 130,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                                title={c.website}
                              >
                                {c.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                                <ExternalLink size={10} />
                              </a>
                            ) : (
                              <span style={{ color: 'var(--erp-dim)' }}>—</span>
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {['BULK_UPLOAD', 'EXCEL_UPLOAD', 'CSV_UPLOAD'].includes(c.dataSource) ? (
                              <span
                                className="erp-badge"
                                style={{
                                  background: 'rgba(139, 92, 246, 0.12)',
                                  color: '#8b5cf6',
                                  border: '1px solid rgba(139, 92, 246, 0.3)',
                                  fontWeight: 600,
                                  fontSize: 10.5,
                                }}
                              >
                                Bulk Upload
                              </span>
                            ) : (
                              <span
                                className="erp-badge"
                                style={{
                                  background: 'rgba(59, 130, 246, 0.12)',
                                  color: '#3b82f6',
                                  border: '1px solid rgba(59, 130, 246, 0.3)',
                                  fontWeight: 600,
                                  fontSize: 10.5,
                                }}
                              >
                                Manual
                              </span>
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <StatusBadge status={c.currentStatus} />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </form>
      </Modal>

      {/* Token Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Token ${detail?.tokenNo || ''}`} size="lg">
        {detail && (
          <>
            <div className="erp-grid-2">
              <div className="erp-card" style={{ padding: 14, fontSize: 13, display: 'grid', gap: 5 }}>
                <div><strong>Token:</strong> {detail.tokenNo} ({detail.roleType})</div>
                <div>
                  <strong>Assigned To:</strong>{' '}
                  {detail.assignment?.employeeId
                    ? `${detail.assignment.employeeId.fullName}${detail.assignment.employeeId.employeeCode ? ` (${detail.assignment.employeeId.employeeCode})` : ''}`
                    : '—'}
                </div>
                <div><strong>Deadline:</strong> {fmtDate(detail.assignment?.deadline)} · <strong>Priority:</strong> <StatusBadge status={detail.assignment?.priority} /></div>
                <div><strong>Instructions:</strong> {detail.assignment?.instructions || '—'}</div>
              </div>
              <div className="erp-card" style={{ padding: 14, display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Progress</strong>
                  <StatusBadge status={detail.status} />
                </div>
                <ProgressBar value={detail.progress} label={`${detail.completedRecords} completed of ${detail.totalRecords}`} />
                <div style={{ fontSize: 12, color: 'var(--erp-dim)' }}>Pending: {detail.pendingRecords}</div>
              </div>
            </div>

            <div className="erp-table-wrap" style={{ maxHeight: 260, overflowY: 'auto' }}>
              <table className="erp-table">
                <thead><tr><th>Data ID</th><th>Company</th><th>Phone</th><th>Work Status</th><th>Last Update</th></tr></thead>
                <tbody>
                  {(detail.records || []).map((r) => (
                    <tr key={r._id}>
                      <td><strong>{r.companyId?.dataCode}</strong></td>
                      <td>{r.companyId?.name}</td>
                      <td>{r.companyId?.primaryPhone || '—'}</td>
                      <td><StatusBadge status={r.workStatus} /></td>
                      <td>{r.lastRemarkCode || r.lastStatusCode || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(detail.history || []).length > 0 && (
              <div className="erp-card" style={{ padding: 14 }}>
                <h4 style={{ margin: '0 0 8px' }}>Assignment & Reassignment History</h4>
                {detail.history.map((h) => (
                  <div key={h._id} style={{ fontSize: 12.5, padding: '5px 0', borderBottom: '1px solid var(--erp-border)' }}>
                    {fmtDateTime(h.changedAt)} — {h.previousEmployeeId ? `${h.previousEmployeeId.fullName} → ` : 'Assigned to '}
                    <strong>{h.newEmployeeId?.fullName}</strong> ({h.reason})
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>

      {/* Reassign Token Modal */}
      <Modal
        open={!!reassignTarget}
        onClose={() => setReassignTarget(null)}
        title={`Reassign Token — ${reassignTarget?.tokenNo || ''}`}
        size="sm"
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setReassignTarget(null)}>Cancel</button>
            <button type="submit" form="reassign-form" className="erp-btn erp-btn--primary">Confirm Reassignment</button>
          </>
        }
      >
        <form id="reassign-form" onSubmit={submitReassign} style={{ display: 'grid', gap: 12 }}>
          <div className="erp-field">
            <label>New {reassignTarget?.roleType} Employee *</label>
            <select className="erp-select" required value={reassignForm.newEmployeeId} onChange={(e) => setReassignForm({ ...reassignForm, newEmployeeId: e.target.value })}>
              <option value="">Select Employee</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>)}
            </select>
          </div>
          <div className="erp-field">
            <label>Reason for Reassignment *</label>
            <textarea className="erp-textarea" rows={3} required value={reassignForm.reason} onChange={(e) => setReassignForm({ ...reassignForm, reason: e.target.value })} placeholder="e.g. Employee on leave / workload balancing" />
          </div>
        </form>
      </Modal>
    </>
  );
}
