import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarClock, Globe, Mail, MessageCircle, Phone, Plus, Search, Trash2, UserCheck } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  ProgressBar,
  SkeletonRows,
  StatCard,
  StatusBadge,
  fmtDate,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

export function TelecallingDashboard() {
  const { toast } = useErp();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/telecalling/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="erp-card"><SkeletonRows /></div>;
  const c = data?.cards || {};

  return (
    <>
      <div className="erp-kpi-grid">
        <StatCard label="Total Assigned Tokens" value={c.totalAssignedTokens} color="#2563eb" onClick={() => navigate('/erp/telecalling/tokens')} />
        <StatCard label="Total Assigned Companies" value={c.totalAssignedCompanies} color="#7c3aed" onClick={() => navigate('/erp/telecalling/work')} />
        <StatCard label="Completed Calls" value={c.completedCalls} color="#10b981" />
        <StatCard label="Pending Calls" value={c.pendingCalls} color="#f59e0b" onClick={() => navigate('/erp/telecalling/work')} />
        <StatCard label="Confirmed" value={c.confirmed} color="#16a34a" />
        <StatCard label="Not Required" value={c.notRequired} color="#ef4444" />
        <StatCard label="Rescheduled" value={c.rescheduled} color="#f97316" onClick={() => navigate('/erp/telecalling/pre-clients')} />
        <StatCard label="References" value={c.references} color="#a855f7" onClick={() => navigate('/erp/telecalling/references')} />
        <StatCard label="Interested Clients" value={c.interestedClients} color="#0ea5e9" onClick={() => navigate('/erp/telecalling/clients')} />
        <StatCard label="Follow-ups" value={c.followups} color="#06b6d4" onClick={() => navigate('/erp/telecalling/pre-clients')} />
      </div>

      <div className="erp-grid-2">
        <div className="erp-card">
          <div className="erp-card__head"><h2 className="erp-card__title">My Active Tokens</h2></div>
          {(data?.tokens || []).length === 0 ? (
            <EmptyState title="No tokens assigned" subtitle="Assigned tokens will appear here automatically." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data.tokens.map((t) => (
                <div key={t._id} className="erp-card" style={{ padding: 12, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{t.tokenNo}</strong>
                    <button className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => navigate(`/erp/telecalling/work?token=${t._id}`)}>
                      Open Work
                    </button>
                  </div>
                  <ProgressBar value={t.progress} label={`${t.completedRecords}/${t.totalRecords} completed`} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="erp-card">
          <div className="erp-card__head"><h2 className="erp-card__title">Recent Calls</h2></div>
          {(data?.recentCalls || []).length === 0 ? (
            <EmptyState title="No call history yet" subtitle="Start working a token to record calling outcomes." />
          ) : (
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead><tr><th>Company</th><th>Status</th><th>Remark</th><th>Time</th></tr></thead>
                <tbody>
                  {data.recentCalls.map((r) => (
                    <tr key={r._id}>
                      <td><strong>{r.companyId?.name || '—'}</strong></td>
                      <td><StatusBadge status={r.statusCode} /></td>
                      <td><StatusBadge status={r.remarkCode} /></td>
                      <td>{fmtDateTime(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const EMPTY_REF = {
  referencePersonName: '',
  phone: '',
  alternativePhone: '',
  companyName: '',
  email: '',
  relationship: '',
  remarks: '',
};

const RETRY_STATUSES = ['NO_ANSWER', 'BUSY', 'SWITCHED_OFF', 'FOLLOWUP_SCHEDULED'];

const FALLBACK_CALLING_STATUSES = [
  { code: 'NOT_CALLED', label: 'Not Called' },
  { code: 'CALLED', label: 'Called' },
  { code: 'CONNECTED', label: 'Connected' },
  { code: 'NO_ANSWER', label: 'No Answer' },
  { code: 'BUSY', label: 'Busy' },
  { code: 'SWITCHED_OFF', label: 'Switched Off' },
  { code: 'INVALID_NUMBER', label: 'Invalid Number' },
  { code: 'FOLLOWUP_SCHEDULED', label: 'Follow-up Scheduled' },
];

const FALLBACK_CALLING_REMARKS = [
  { code: 'NOT_REQUIRED', label: 'Not Required' },
  { code: 'CONFIRM', label: 'Confirm' },
  { code: 'RESCHEDULE', label: 'Reschedule' },
  { code: 'REFERENCES', label: 'References' },
];

export function TelecallingWorkPage() {
  const { fields, refreshFields, toast, getOptionLabel } = useErp();
  const [params, setParams] = useSearchParams();
  const [tokens, setTokens] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const [records, setRecords] = useState([]);
  const [activeRec, setActiveRec] = useState(null);
  const [history, setHistory] = useState([]);
  const [companyHistory, setCompanyHistory] = useState([]);
  const [historyTab, setHistoryTab] = useState('company');
  const [queueFilter, setQueueFilter] = useState('ALL');
  const [queueSearch, setQueueSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [statusCode, setStatusCode] = useState('CALLED');
  const [remarkCode, setRemarkCode] = useState('');
  const [notReqReason, setNotReqReason] = useState('');
  const [remarksText, setRemarksText] = useState('');
  const [contactUpdate, setContactUpdate] = useState({
    contactPerson: '',
    designation: '',
    whatsappNumber: '',
    email: '',
  });
  const [confirmForm, setConfirmForm] = useState({
    confirmationDate: new Date().toISOString().slice(0, 10),
    details: '',
    projectInterest: '',
    clientType: 'INTERESTED',
    additionalRemarks: '',
  });
  const [reschedForm, setReschedForm] = useState({
    phone: '',
    rescheduleDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    rescheduleTime: '11:00',
    reason: '',
    remarks: '',
  });
  const [refsList, setRefsList] = useState([{ ...EMPTY_REF }]);
  const [saving, setSaving] = useState(false);

  const syncCompanyFields = (rec) => {
    const c = rec?.companyId;
    setContactUpdate({
      contactPerson: c?.contactPerson || '',
      designation: c?.designation || '',
      whatsappNumber: c?.whatsappNumber || '',
      email: c?.email || '',
    });
    setReschedForm({
      phone: c?.primaryPhone || '',
      rescheduleDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      rescheduleTime: '11:00',
      reason: '',
      remarks: '',
    });
    setConfirmForm({
      confirmationDate: new Date().toISOString().slice(0, 10),
      details: '',
      projectInterest: '',
      clientType: 'INTERESTED',
      additionalRemarks: '',
    });
    setRefsList([{ ...EMPTY_REF }]);
    setStatusCode('CALLED');
    setRemarkCode('');
    setNotReqReason('');
    setRemarksText('');
  };

  const loadCompanyHistory = async (companyId) => {
    if (!companyId) return setCompanyHistory([]);
    try {
      const res = await api.get(`/telecalling/history?companyId=${companyId}&pageSize=25`);
      setCompanyHistory(res.data || []);
    } catch {
      setCompanyHistory([]);
    }
  };

  const load = async (tokenId = params.get('token') || '') => {
    setLoading(true);
    try {
      const [wRes, hRes] = await Promise.all([
        api.get(`/telecalling/assigned-work${tokenId ? `?tokenId=${tokenId}` : ''}`),
        api.get('/telecalling/history?pageSize=25'),
      ]);
      setTokens(wRes.data.tokens || []);
      setSelectedToken(wRes.data.selectedToken || null);
      const recs = wRes.data.records || [];
      setRecords(recs);
      const nextActive =
        recs.find((r) => r._id === activeRec?._id) ||
        recs.find((r) => r.workStatus !== 'COMPLETED') ||
        recs[0] ||
        null;
      setActiveRec(nextActive);
      syncCompanyFields(nextActive);
      setHistory(hRes.data || []);
      if (nextActive?.companyId?._id) {
        await loadCompanyHistory(nextActive.companyId._id);
      } else {
        setCompanyHistory([]);
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!fields.calling_status?.length || !fields.calling_remarks?.length) {
      refreshFields();
    }
  }, [fields.calling_status?.length, fields.calling_remarks?.length, refreshFields]);

  useEffect(() => {
    load(params.get('token') || '');
  }, [params.get('token')]);

  const callingStatuses = fields.calling_status?.length ? fields.calling_status : FALLBACK_CALLING_STATUSES;
  const callingRemarks = fields.calling_remarks?.length ? fields.calling_remarks : FALLBACK_CALLING_REMARKS;

  const comp = activeRec?.companyId || null;

  const filteredRecords = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return records.filter((r) => {
      if (queueFilter === 'PENDING' && r.workStatus === 'COMPLETED') return false;
      if (queueFilter === 'COMPLETED' && r.workStatus !== 'COMPLETED') return false;
      if (!q) return true;
      const c = r.companyId || {};
      return (
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.dataCode || '').toLowerCase().includes(q) ||
        String(c.primaryPhone || '').includes(q) ||
        String(c.contactPerson || '').toLowerCase().includes(q)
      );
    });
  }, [records, queueFilter, queueSearch]);

  const selectCompanyRecord = (r) => {
    setActiveRec(r);
    syncCompanyFields(r);
    loadCompanyHistory(r.companyId?._id);
  };

  const handleStatusChange = (nextStatus) => {
    setStatusCode(nextStatus);
    if (RETRY_STATUSES.includes(nextStatus)) {
      if (!remarkCode || ['CONFIRM', 'NOT_REQUIRED', 'REFERENCES', 'INVALID_NUMBER'].includes(remarkCode)) {
        setRemarkCode('RETRY_LATER');
      }
    } else if (nextStatus === 'INVALID_NUMBER') {
      setRemarkCode('INVALID_NUMBER');
    } else if (remarkCode === 'RETRY_LATER' || remarkCode === 'INVALID_NUMBER') {
      setRemarkCode('');
    }
  };

  const handleRemarkChange = (val) => {
    setRemarkCode(val);
    if (val === 'RESCHEDULE' && comp) {
      setReschedForm((f) => ({
        ...f,
        phone: comp.primaryPhone || '',
        rescheduleDate: f.rescheduleDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        rescheduleTime: f.rescheduleTime || '11:00',
      }));
    } else if (val === 'REFERENCES' && refsList.length === 0) {
      setRefsList([{ ...EMPTY_REF }]);
    }
  };

  const submitActivity = async (e) => {
    e?.preventDefault();
    if (!selectedToken || !comp) return;
    if (!remarkCode) {
      return toast('Please choose an Outcome (Confirm, Reschedule, Not Required, References, or Retry Later).', 'warn');
    }
    if (remarkCode === 'NOT_REQUIRED' && !notReqReason.trim() && !remarksText.trim()) {
      return toast('Please enter a reason why this lead is not required.', 'warn');
    }
    if (remarkCode === 'RESCHEDULE' && !reschedForm.rescheduleDate) {
      return toast('Please select a callback date for rescheduling.', 'warn');
    }
    if (remarkCode === 'REFERENCES') {
      const invalidRef = refsList.find((r) => !r.referencePersonName.trim() || String(r.phone || '').trim().length < 7);
      if (invalidRef) {
        return toast('Each reference requires a Name and valid Phone (at least 7 digits).', 'warn');
      }
    }

    setSaving(true);
    try {
      const payload = {
        tokenId: selectedToken._id,
        companyId: comp._id,
        statusCode,
        remarkCode,
        remarksText,
        contactUpdate,
        notRequiredReason: notReqReason,
        confirmDetails:
          remarkCode === 'CONFIRM'
            ? {
                ...confirmForm,
                contactPerson: contactUpdate.contactPerson || comp.contactPerson || '',
              }
            : undefined,
        rescheduleDetails:
          remarkCode === 'RESCHEDULE'
            ? {
                ...reschedForm,
                contactPerson: contactUpdate.contactPerson || comp.contactPerson || '',
              }
            : undefined,
        references: remarkCode === 'REFERENCES' ? refsList : undefined,
      };
      await api.post('/telecalling/activities', payload);
      const label =
        remarkCode === 'RETRY_LATER'
          ? 'Retry Later (Kept Pending)'
          : remarkCode === 'INVALID_NUMBER'
          ? 'Invalid Number'
          : getOptionLabel('calling_remarks', remarkCode);
      toast(`Saved calling update: ${label}.`, 'success');
      await load(selectedToken._id);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const waClean = (p) => String(p || '').replace(/\D/g, '');
  const webUrl = (u) => (!u ? '' : /^https?:\/\//i.test(u) ? u : `https://${u}`);
  const pendingCount = records.filter((r) => r.workStatus !== 'COMPLETED').length;
  const completedCount = records.length - pendingCount;

  const submitButtonLabel =
    remarkCode === 'CONFIRM'
      ? 'Save & Confirm Client'
      : remarkCode === 'RESCHEDULE'
      ? 'Save & Schedule Callback'
      : remarkCode === 'REFERENCES'
      ? `Save ${refsList.length} Reference(s)`
      : remarkCode === 'RETRY_LATER'
      ? 'Log Attempt (Keep Pending)'
      : 'Save Calling Update';

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-filters">
            <strong style={{ fontSize: 13.5 }}>Select Assigned Token:</strong>
            <select
              className="erp-select"
              style={{ width: 280 }}
              value={selectedToken?._id || ''}
              onChange={(e) => setParams({ token: e.target.value })}
            >
              {tokens.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.tokenNo} ({t.completedRecords}/{t.totalRecords} done · {t.progress}%)
                </option>
              ))}
            </select>
          </div>
          {selectedToken && (
            <div style={{ width: 240 }}>
              <ProgressBar
                value={selectedToken.totalRecords ? Math.round((selectedToken.completedRecords / selectedToken.totalRecords) * 100) : 0}
                label={`${selectedToken.completedRecords}/${selectedToken.totalRecords} Completed`}
              />
            </div>
          )}
        </div>
        {selectedToken && (selectedToken.instructions || selectedToken.deadline || selectedToken.priority) && (
          <div
            style={{
              marginTop: 10,
              padding: '8px 12px',
              borderRadius: 8,
              background: 'var(--erp-surface-2)',
              border: '1px solid var(--erp-border)',
              fontSize: 12.5,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 14,
              alignItems: 'center',
            }}
          >
            {selectedToken.priority && (
              <span><strong>Priority:</strong> <StatusBadge status={selectedToken.priority} /></span>
            )}
            {selectedToken.deadline && (
              <span><strong>Deadline:</strong> {fmtDate(selectedToken.deadline)}</span>
            )}
            {selectedToken.instructions && (
              <span><strong>Admin Instructions:</strong> {selectedToken.instructions}</span>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="erp-card"><SkeletonRows /></div>
      ) : !selectedToken || records.length === 0 ? (
        <div className="erp-card"><EmptyState title="No assigned records" subtitle="Once Super Admin assigns a Telecalling token, companies will appear here." /></div>
      ) : (
        <div className="erp-grid-2" style={{ gridTemplateColumns: 'minmax(280px, 350px) 1fr', alignItems: 'start' }}>
          {/* Left queue */}
          <div className="erp-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 14 }}>Assigned Companies ({records.length})</h3>
              <span style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>{pendingCount} pending</span>
            </div>

            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--erp-dim)' }} />
              <input
                className="erp-input"
                style={{ paddingLeft: 30, height: 34, fontSize: 12.5 }}
                placeholder="Search company, DB ID, phone..."
                value={queueSearch}
                onChange={(e) => setQueueSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {[
                ['ALL', `All (${records.length})`],
                ['PENDING', `Pending (${pendingCount})`],
                ['COMPLETED', `Done (${completedCount})`],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  className={`erp-btn erp-btn--sm ${queueFilter === k ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
                  style={{ flex: 1, justifyContent: 'center', fontSize: 11.5 }}
                  onClick={() => setQueueFilter(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 620, overflowY: 'auto' }}>
              {filteredRecords.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5, color: 'var(--erp-dim)' }}>
                  No matching companies.
                </div>
              ) : (
                filteredRecords.map((r) => {
                  const c = r.companyId || {};
                  const isActive = activeRec?._id === r._id;
                  return (
                    <button
                      key={r._id}
                      type="button"
                      onClick={() => selectCompanyRecord(r)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: `1px solid ${isActive ? 'var(--erp-primary)' : 'var(--erp-border)'}`,
                        background: isActive ? 'rgba(99, 102, 241, 0.08)' : 'var(--erp-surface-2)',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
                        <strong style={{ fontSize: 13, color: 'var(--erp-text)', lineHeight: 1.3 }}>{c.name}</strong>
                        <StatusBadge status={r.workStatus} />
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: 'var(--erp-primary)', fontFamily: 'ui-monospace, monospace' }}>{c.dataCode}</span>
                        <span>·</span>
                        <span>{c.primaryPhone || 'No phone'}</span>
                        {c.secondaryPhone && <span>(+Alt)</span>}
                      </div>
                      {(c.contactPerson || r.lastRemarkCode) && (
                        <div style={{ fontSize: 11, color: 'var(--erp-muted)', marginTop: 3, display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                          <span>{c.contactPerson || ''}</span>
                          {r.lastRemarkCode && <StatusBadge status={r.lastRemarkCode} />}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right active company workspace */}
          {comp && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="erp-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ fontSize: 12, color: 'var(--erp-primary)', fontWeight: 700 }}>{comp.dataCode} · Token {selectedToken.tokenNo}</div>
                    <h2 style={{ margin: '4px 0 8px', fontSize: 20 }}>{comp.name}</h2>
                    <div style={{ fontSize: 13, color: 'var(--erp-muted)', display: 'grid', gap: 5, lineHeight: 1.45 }}>
                      <div>
                        <strong>Contact:</strong> {comp.contactPerson || 'Not specified'}
                        {comp.designation ? ` (${comp.designation})` : ''}
                      </div>
                      {(comp.description || comp.industry) && (
                        <div style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                          <strong>Business / Industry:</strong>{' '}
                          {comp.description || getOptionLabel('industry', comp.industry)}
                        </div>
                      )}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
                        <span><strong>Phone:</strong> {comp.primaryPhone || '—'}</span>
                        {comp.secondaryPhone && <span><strong>Alt Phone:</strong> {comp.secondaryPhone}</span>}
                        <span><strong>WhatsApp:</strong> {comp.whatsappNumber || '—'}</span>
                        <span><strong>Email:</strong> {comp.email || '—'}</span>
                      </div>
                      <div>
                        <strong>Address:</strong>{' '}
                        {[comp.address, comp.city, comp.district, comp.state, comp.country, comp.postalCode].filter(Boolean).join(', ') || '—'}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <StatusBadge status={activeRec.workStatus} />
                    {activeRec.lastStatusCode && (
                      <span style={{ fontSize: 11, color: 'var(--erp-dim)' }}>
                        Last Status: {getOptionLabel('calling_status', activeRec.lastStatusCode)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Contact Action Buttons */}
                <div className="erp-contact-actions" style={{ marginTop: 14 }}>
                  {comp.primaryPhone && (
                    <a className="erp-contact-btn erp-contact-btn--call" href={`tel:${comp.primaryPhone}`}>
                      <Phone size={15} /> Call {comp.primaryPhone}
                    </a>
                  )}
                  {comp.secondaryPhone && (
                    <a className="erp-contact-btn erp-contact-btn--call" style={{ opacity: 0.9 }} href={`tel:${comp.secondaryPhone}`}>
                      <Phone size={15} /> Alt: {comp.secondaryPhone}
                    </a>
                  )}
                  {(comp.whatsappNumber || comp.primaryPhone) && (
                    <a
                      className="erp-contact-btn erp-contact-btn--wa"
                      href={`https://wa.me/${waClean(comp.whatsappNumber || comp.primaryPhone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ivx-ignore="1"
                    >
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                  )}
                  {comp.email && (
                    <a className="erp-contact-btn erp-contact-btn--email" href={`mailto:${comp.email}`}>
                      <Mail size={15} /> Email
                    </a>
                  )}
                  {comp.website && (
                    <a className="erp-contact-btn erp-contact-btn--web" href={webUrl(comp.website)} target="_blank" rel="noopener noreferrer">
                      <Globe size={15} /> Website
                    </a>
                  )}
                </div>
              </div>

              {/* Work Update Form */}
              <form className="erp-card" onSubmit={submitActivity} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 15 }}>Work Update — Calling & Outcome</h3>
                  <span style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                    Fill status, outcome, and any updated contact info below
                  </span>
                </div>

                <div className="erp-form-grid">
                  <div className="erp-field">
                    <label>Category</label>
                    <input className="erp-input" readOnly value="Telecalling" />
                  </div>
                  <div className="erp-field">
                    <label>Calling Status (DB-driven) *</label>
                    <select className="erp-select" value={statusCode} onChange={(e) => handleStatusChange(e.target.value)}>
                      {callingStatuses.map((o) => (
                        <option key={o.code} value={o.code}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="erp-field">
                    <label>Remarks / Outcome (DB-driven) *</label>
                    <select className="erp-select" value={remarkCode} onChange={(e) => handleRemarkChange(e.target.value)}>
                      <option value="">— Select Outcome —</option>
                      {callingRemarks.map((o) => (
                        <option key={o.code} value={o.code}>{o.label}</option>
                      ))}
                      <option value="RETRY_LATER">Retry Later (No Answer / Busy — Keep Pending)</option>
                      <option value="INVALID_NUMBER">Invalid / Wrong Number (Close Record)</option>
                    </select>
                  </div>
                </div>

                {/* Contact Info Enrichment Row */}
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--erp-surface-2)', border: '1px solid var(--erp-border)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--erp-text)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <UserCheck size={14} color="var(--erp-primary)" /> Update Contact Details (Optional — saves directly to Company DB)
                  </div>
                  <div className="erp-form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
                    <div className="erp-field">
                      <label>Contact Person</label>
                      <input
                        className="erp-input"
                        placeholder="Name of person spoken to"
                        value={contactUpdate.contactPerson}
                        onChange={(e) => setContactUpdate({ ...contactUpdate, contactPerson: e.target.value })}
                      />
                    </div>
                    <div className="erp-field">
                      <label>Designation</label>
                      <input
                        className="erp-input"
                        placeholder="e.g. Director / Manager"
                        value={contactUpdate.designation}
                        onChange={(e) => setContactUpdate({ ...contactUpdate, designation: e.target.value })}
                      />
                    </div>
                    <div className="erp-field">
                      <label>WhatsApp Number</label>
                      <input
                        className="erp-input"
                        placeholder="WhatsApp number"
                        value={contactUpdate.whatsappNumber}
                        onChange={(e) => setContactUpdate({ ...contactUpdate, whatsappNumber: e.target.value })}
                      />
                    </div>
                    <div className="erp-field">
                      <label>Email</label>
                      <input
                        className="erp-input"
                        type="email"
                        placeholder="Email address"
                        value={contactUpdate.email}
                        onChange={(e) => setContactUpdate({ ...contactUpdate, email: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Outcome-specific workflows */}
                {remarkCode === 'CONFIRM' && (
                  <div className="erp-form-grid" style={{ padding: 14, background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 10 }}>
                    <div className="erp-field">
                      <label>Confirmation Date</label>
                      <input type="date" className="erp-input" value={confirmForm.confirmationDate} onChange={(e) => setConfirmForm({ ...confirmForm, confirmationDate: e.target.value })} />
                    </div>
                    <div className="erp-field">
                      <label>Project Interest</label>
                      <select className="erp-select" value={confirmForm.projectInterest} onChange={(e) => setConfirmForm({ ...confirmForm, projectInterest: e.target.value })}>
                        <option value="">Select Project Type</option>
                        {(fields.project_type || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                      </select>
                    </div>
                    <div className="erp-field">
                      <label>Classify Client As</label>
                      <select className="erp-select" value={confirmForm.clientType} onChange={(e) => setConfirmForm({ ...confirmForm, clientType: e.target.value })}>
                        <option value="INTERESTED">Interested Client (Clients)</option>
                        <option value="FOLLOWING">Follow-up Client (Pre-Clients)</option>
                      </select>
                    </div>
                    <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
                      <label>Requirement / Confirmation Details</label>
                      <textarea className="erp-textarea" rows={2} value={confirmForm.details} onChange={(e) => setConfirmForm({ ...confirmForm, details: e.target.value })} placeholder="Requirement summary, budget, timeline & discussion details…" />
                    </div>
                    <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
                      <label>Additional Remarks</label>
                      <input className="erp-input" value={confirmForm.additionalRemarks} onChange={(e) => setConfirmForm({ ...confirmForm, additionalRemarks: e.target.value })} />
                    </div>
                  </div>
                )}

                {remarkCode === 'RESCHEDULE' && (
                  <div className="erp-form-grid" style={{ padding: 14, background: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.28)', borderRadius: 10 }}>
                    <div className="erp-field">
                      <label>Callback Date *</label>
                      <input type="date" className="erp-input" required value={reschedForm.rescheduleDate} onChange={(e) => setReschedForm({ ...reschedForm, rescheduleDate: e.target.value })} />
                    </div>
                    <div className="erp-field">
                      <label>Callback Time</label>
                      <input type="time" className="erp-input" value={reschedForm.rescheduleTime} onChange={(e) => setReschedForm({ ...reschedForm, rescheduleTime: e.target.value })} />
                    </div>
                    <div className="erp-field">
                      <label>Callback Phone</label>
                      <input className="erp-input" value={reschedForm.phone} onChange={(e) => setReschedForm({ ...reschedForm, phone: e.target.value })} />
                    </div>
                    <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
                      <label>Reason for Reschedule *</label>
                      <input className="erp-input" placeholder="e.g. Decision maker busy, requested callback tomorrow" value={reschedForm.reason} onChange={(e) => setReschedForm({ ...reschedForm, reason: e.target.value })} />
                    </div>
                    <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
                      <label>Notes</label>
                      <textarea className="erp-textarea" rows={2} value={reschedForm.remarks} onChange={(e) => setReschedForm({ ...reschedForm, remarks: e.target.value })} />
                    </div>
                    <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--erp-dim)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CalendarClock size={14} /> Creates a Pre-Client follow-up reminder and keeps this record <strong>PENDING</strong> until resolved.
                    </div>
                  </div>
                )}

                {remarkCode === 'REFERENCES' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.25)', borderRadius: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13 }}>Add References (Multiple Allowed)</strong>
                      <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => setRefsList((l) => [...l, { ...EMPTY_REF }])}>
                        <Plus size={14} /> Add Another Reference
                      </button>
                    </div>
                    {refsList.map((ref, idx) => (
                      <div key={idx} className="erp-card" style={{ padding: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <strong style={{ fontSize: 12.5 }}>Reference #{idx + 1}</strong>
                          {refsList.length > 1 && (
                            <button type="button" className="erp-btn erp-btn--ghost erp-btn--sm" onClick={() => setRefsList((l) => l.filter((_, i) => i !== idx))}>
                              <Trash2 size={14} color="#ef4444" />
                            </button>
                          )}
                        </div>
                        <div className="erp-form-grid">
                          <div className="erp-field"><label>Reference Name *</label><input className="erp-input" value={ref.referencePersonName} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, referencePersonName: e.target.value } : x)))} /></div>
                          <div className="erp-field"><label>Phone *</label><input className="erp-input" value={ref.phone} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, phone: e.target.value } : x)))} /></div>
                          <div className="erp-field"><label>Alternative Phone</label><input className="erp-input" value={ref.alternativePhone} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, alternativePhone: e.target.value } : x)))} /></div>
                          <div className="erp-field"><label>Company</label><input className="erp-input" value={ref.companyName} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, companyName: e.target.value } : x)))} /></div>
                          <div className="erp-field"><label>Email</label><input className="erp-input" value={ref.email} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, email: e.target.value } : x)))} /></div>
                          <div className="erp-field"><label>Relationship</label><input className="erp-input" value={ref.relationship} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, relationship: e.target.value } : x)))} /></div>
                          <div className="erp-field" style={{ gridColumn: '1 / -1' }}><label>Remarks</label><input className="erp-input" value={ref.remarks} onChange={(e) => setRefsList((l) => l.map((x, i) => (i === idx ? { ...x, remarks: e.target.value } : x)))} /></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {remarkCode === 'NOT_REQUIRED' && (
                  <div className="erp-form-grid" style={{ padding: 14, background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 10 }}>
                    <div className="erp-field">
                      <label>Reason *</label>
                      <input className="erp-input" value={notReqReason} onChange={(e) => setNotReqReason(e.target.value)} placeholder="e.g. Already has vendor / Not looking" />
                    </div>
                    <div className="erp-field">
                      <label>Additional Remarks</label>
                      <input className="erp-input" value={remarksText} onChange={(e) => setRemarksText(e.target.value)} placeholder="Optional notes" />
                    </div>
                  </div>
                )}

                {(remarkCode === '' || remarkCode === 'RETRY_LATER' || remarkCode === 'INVALID_NUMBER') && (
                  <div className="erp-field">
                    <label>Call Notes / Remarks</label>
                    <textarea
                      className="erp-textarea"
                      rows={2}
                      value={remarksText}
                      onChange={(e) => setRemarksText(e.target.value)}
                      placeholder="Add call notes, response summary, or best time to call back…"
                    />
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="submit" className="erp-btn erp-btn--primary" disabled={saving}>
                    {saving ? 'Saving…' : submitButtonLabel}
                  </button>
                </div>
              </form>

              {/* Call History */}
              <div className="erp-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 15 }}>Append-Only Call History</h3>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className={`erp-btn erp-btn--sm ${historyTab === 'company' ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
                      onClick={() => setHistoryTab('company')}
                    >
                      This Company ({companyHistory.length})
                    </button>
                    <button
                      type="button"
                      className={`erp-btn erp-btn--sm ${historyTab === 'all' ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
                      onClick={() => setHistoryTab('all')}
                    >
                      All My Calls ({history.length})
                    </button>
                  </div>
                </div>
                {(historyTab === 'company' ? companyHistory : history).length === 0 ? (
                  <div style={{ fontSize: 13, color: 'var(--erp-dim)' }}>
                    {historyTab === 'company' ? `No calls logged yet for ${comp.name}.` : 'No calls logged yet.'}
                  </div>
                ) : (
                  <div className="erp-table-wrap">
                    <table className="erp-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          {historyTab === 'all' && <th>Company</th>}
                          <th>Status</th>
                          <th>Outcome</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(historyTab === 'company' ? companyHistory : history).map((h) => (
                          <tr key={h._id}>
                            <td style={{ whiteSpace: 'nowrap' }}>{fmtDateTime(h.createdAt)}</td>
                            {historyTab === 'all' && <td><strong>{h.companyId?.name || '—'}</strong></td>}
                            <td><StatusBadge status={h.statusCode} /></td>
                            <td><StatusBadge status={h.remarkCode} /></td>
                            <td>{h.remarksText || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
