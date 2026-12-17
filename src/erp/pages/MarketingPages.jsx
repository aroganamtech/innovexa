import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Globe, Mail, MessageCircle, Phone, Search, UserCheck } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  Pagination,
  ProgressBar,
  SkeletonRows,
  StatCard,
  StatusBadge,
  fmtDate,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

export function MarketingDashboard() {
  const { fields, toast } = useErp();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/marketing/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="erp-card"><SkeletonRows /></div>;
  const c = data?.cards || {};
  const pipeline = data?.pipeline || {};
  const mktStatuses = fields.marketing_status || [];

  return (
    <>
      <div className="erp-kpi-grid">
        <StatCard label="Assigned Tokens" value={c.assignedTokens} color="#2563eb" onClick={() => navigate('/erp/marketing/tokens')} />
        <StatCard label="Assigned Companies" value={c.assignedCompanies} color="#7c3aed" onClick={() => navigate('/erp/marketing/work')} />
        <StatCard label="Contacted Companies" value={c.contactedCompanies} color="#0ea5e9" />
        <StatCard label="Pending Activities" value={c.pendingActivities} color="#f59e0b" onClick={() => navigate('/erp/marketing/work')} />
        <StatCard label="Interested Companies" value={c.interestedCompanies} color="#10b981" onClick={() => navigate('/erp/marketing/clients')} />
        <StatCard label="Follow-ups" value={c.followups} color="#f97316" onClick={() => navigate('/erp/marketing/pre-clients')} />
        <StatCard label="Meetings Scheduled" value={c.meetingsScheduled} color="#8b5cf6" />
        <StatCard label="Proposals Requested" value={c.proposalsRequested} color="#a855f7" />
        <StatCard label="Converted Clients" value={c.convertedClients} color="#16a34a" onClick={() => navigate('/erp/marketing/clients')} />
      </div>

      {/* Marketing Status Pipeline */}
      <div className="erp-card">
        <div className="erp-card__head"><h2 className="erp-card__title">Marketing Status Pipeline (DB-driven)</h2></div>
        <div className="erp-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
          {mktStatuses.map((s) => (
            <div key={s.code} className="erp-kpi" style={{ '--kpi-color': s.color || '#2563eb' }}>
              <span className="erp-kpi__val">{pipeline[s.code] || 0}</span>
              <span className="erp-kpi__label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card__head"><h2 className="erp-card__title">Recent Marketing Activities</h2></div>
        {(data?.recentActivities || []).length === 0 ? (
          <EmptyState title="No marketing activities yet" subtitle="Open My Work to contact assigned companies and log marketing updates." />
        ) : (
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead><tr><th>Date</th><th>Company</th><th>Method</th><th>Status</th><th>Summary</th></tr></thead>
              <tbody>
                {data.recentActivities.map((a) => (
                  <tr key={a._id}>
                    <td>{fmtDateTime(a.createdAt)}</td>
                    <td><strong>{a.companyId?.name || '—'}</strong></td>
                    <td>{a.contactMethod}</td>
                    <td><StatusBadge status={a.statusCode} /></td>
                    <td>{a.discussionSummary || a.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

const FALLBACK_MARKETING_STATUSES = [
  { code: 'NOT_STARTED', label: 'Not Started' },
  { code: 'CONTACTED', label: 'Contacted' },
  { code: 'EMAIL_SENT', label: 'Email Sent' },
  { code: 'WHATSAPP_SENT', label: 'WhatsApp Sent' },
  { code: 'INTERESTED', label: 'Interested' },
  { code: 'FOLLOWUP_REQUIRED', label: 'Follow-up Required' },
  { code: 'MEETING_SCHEDULED', label: 'Meeting Scheduled' },
  { code: 'PROPOSAL_REQUESTED', label: 'Proposal Requested' },
  { code: 'NOT_INTERESTED', label: 'Not Interested' },
  { code: 'COMPLETED', label: 'Completed' },
];

export function MarketingWorkPage() {
  const { fields, refreshFields, toast, getOptionLabel } = useErp();
  const [params, setParams] = useSearchParams();
  const [tokens, setTokens] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const [records, setRecords] = useState([]);
  const [activeRec, setActiveRec] = useState(null);
  const [history, setHistory] = useState([]);
  const [queueFilter, setQueueFilter] = useState('ALL');
  const [queueSearch, setQueueSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    activityType: 'OUTREACH',
    contactMethod: 'EMAIL',
    activityDate: new Date().toISOString().slice(0, 10),
    contactPerson: '',
    designation: '',
    whatsappNumber: '',
    email: '',
    discussionSummary: '',
    statusCode: 'CONTACTED',
    nextFollowupDate: '',
    nextFollowupTime: '11:00',
    projectInterest: '',
    remarks: '',
  });

  const syncCompanyFields = (rec) => {
    const c = rec?.companyId;
    setForm((f) => ({
      ...f,
      contactPerson: c?.contactPerson || '',
      designation: c?.designation || '',
      whatsappNumber: c?.whatsappNumber || '',
      email: c?.email || '',
      discussionSummary: '',
      remarks: '',
      nextFollowupDate: '',
      nextFollowupTime: '11:00',
    }));
  };

  const loadCompanyHistory = async (companyId) => {
    if (!companyId) return setHistory([]);
    try {
      const res = await api.get(`/marketing/history?companyId=${companyId}&pageSize=25`);
      setHistory(res.data || []);
    } catch {
      setHistory([]);
    }
  };

  const load = async (tokenId = params.get('token') || '') => {
    setLoading(true);
    try {
      const res = await api.get(`/marketing/assigned-work${tokenId ? `?tokenId=${tokenId}` : ''}`);
      setTokens(res.data.tokens || []);
      setSelectedToken(res.data.selectedToken || null);
      const recs = res.data.records || [];
      setRecords(recs);
      const nextActive = recs.find((r) => r._id === activeRec?._id) || recs.find((r) => r.workStatus !== 'COMPLETED') || recs[0] || null;
      setActiveRec(nextActive);
      syncCompanyFields(nextActive);
      if (nextActive?.companyId?._id) {
        await loadCompanyHistory(nextActive.companyId._id);
      } else {
        setHistory([]);
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!fields.marketing_status?.length) {
      refreshFields();
    }
  }, [fields.marketing_status?.length, refreshFields]);

  useEffect(() => {
    load(params.get('token') || '');
  }, [params.get('token')]);

  const marketingStatuses = fields.marketing_status?.length ? fields.marketing_status : FALLBACK_MARKETING_STATUSES;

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
        String(c.email || '').toLowerCase().includes(q)
      );
    });
  }, [records, queueFilter, queueSearch]);

  const submitActivity = async (e) => {
    e.preventDefault();
    if (!selectedToken || !comp) return;
    setSaving(true);
    try {
      await api.post('/marketing/activities', {
        tokenId: selectedToken._id,
        companyId: comp._id,
        activityType: form.activityType,
        contactMethod: form.contactMethod,
        activityDate: form.activityDate,
        contactPerson: form.contactPerson,
        discussionSummary: form.discussionSummary,
        statusCode: form.statusCode,
        nextFollowupDate: form.nextFollowupDate || null,
        nextFollowupTime: form.nextFollowupTime || '11:00',
        projectInterest: form.projectInterest,
        remarks: form.remarks,
        contactUpdate: {
          designation: form.designation,
          whatsappNumber: form.whatsappNumber,
          email: form.email,
        },
      });
      toast('Marketing activity saved & statistics updated.', 'success');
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

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-filters">
            <strong style={{ fontSize: 13.5 }}>Assigned Marketing Token:</strong>
            <select className="erp-select" style={{ width: 280 }} value={selectedToken?._id || ''} onChange={(e) => setParams({ token: e.target.value })}>
              {tokens.map((t) => (
                <option key={t._id} value={t._id}>{t.tokenNo} ({t.completedRecords}/{t.totalRecords} done · {t.progress}%)</option>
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
            {selectedToken.priority && <span><strong>Priority:</strong> <StatusBadge status={selectedToken.priority} /></span>}
            {selectedToken.deadline && <span><strong>Deadline:</strong> {fmtDate(selectedToken.deadline)}</span>}
            {selectedToken.instructions && <span><strong>Admin Instructions:</strong> {selectedToken.instructions}</span>}
          </div>
        )}
      </div>

      {loading ? (
        <div className="erp-card"><SkeletonRows /></div>
      ) : !selectedToken || records.length === 0 ? (
        <div className="erp-card"><EmptyState title="No assigned marketing work" subtitle="Assigned marketing tokens will appear here automatically." /></div>
      ) : (
        <div className="erp-grid-2" style={{ gridTemplateColumns: 'minmax(280px, 350px) 1fr', alignItems: 'start' }}>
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
              {filteredRecords.map((r) => {
                const c = r.companyId || {};
                const isActive = activeRec?._id === r._id;
                return (
                  <button
                    key={r._id}
                    type="button"
                    onClick={() => {
                      setActiveRec(r);
                      syncCompanyFields(r);
                      loadCompanyHistory(c._id);
                    }}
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
                      <strong style={{ fontSize: 13, color: 'var(--erp-text)' }}>{c.name}</strong>
                      <StatusBadge status={r.lastStatusCode || r.workStatus} />
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 4, display: 'flex', gap: 6 }}>
                      <span style={{ fontWeight: 700, color: 'var(--erp-primary)', fontFamily: 'ui-monospace, monospace' }}>{c.dataCode}</span>
                      <span>·</span>
                      <span>{c.primaryPhone || c.email || '—'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {comp && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="erp-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: 'var(--erp-primary)', fontWeight: 700 }}>{comp.dataCode} · Token {selectedToken.tokenNo}</div>
                    <h2 style={{ margin: '4px 0 8px', fontSize: 20 }}>{comp.name}</h2>
                    <div style={{ fontSize: 13, color: 'var(--erp-muted)', display: 'grid', gap: 5, lineHeight: 1.45 }}>
                      <div><strong>Contact:</strong> {comp.contactPerson || 'Not specified'} {comp.designation ? `(${comp.designation})` : ''}</div>
                      {(comp.description || comp.industry) && (
                        <div style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                          <strong>Business / Industry:</strong> {comp.description || getOptionLabel('industry', comp.industry)}
                        </div>
                      )}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
                        <span><strong>Phone:</strong> {comp.primaryPhone || '—'}</span>
                        {comp.secondaryPhone && <span><strong>Alt Phone:</strong> {comp.secondaryPhone}</span>}
                        <span><strong>WhatsApp:</strong> {comp.whatsappNumber || '—'}</span>
                        <span><strong>Email:</strong> {comp.email || '—'}</span>
                      </div>
                      <div><strong>Address:</strong> {[comp.address, comp.city, comp.district, comp.state, comp.country, comp.postalCode].filter(Boolean).join(', ') || '—'}</div>
                    </div>
                  </div>
                  <StatusBadge status={activeRec.lastStatusCode || activeRec.workStatus} />
                </div>

                <div className="erp-contact-actions" style={{ marginTop: 14 }}>
                  {comp.primaryPhone && <a className="erp-contact-btn erp-contact-btn--call" href={`tel:${comp.primaryPhone}`}><Phone size={15} /> Call {comp.primaryPhone}</a>}
                  {comp.secondaryPhone && <a className="erp-contact-btn erp-contact-btn--call" style={{ opacity: 0.9 }} href={`tel:${comp.secondaryPhone}`}><Phone size={15} /> Alt: {comp.secondaryPhone}</a>}
                  {(comp.whatsappNumber || comp.primaryPhone) && (
                    <a className="erp-contact-btn erp-contact-btn--wa" href={`https://wa.me/${waClean(comp.whatsappNumber || comp.primaryPhone)}`} target="_blank" rel="noopener noreferrer" data-ivx-ignore="1">
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                  )}
                  {comp.email && <a className="erp-contact-btn erp-contact-btn--email" href={`mailto:${comp.email}`}><Mail size={15} /> Email</a>}
                  {comp.website && <a className="erp-contact-btn erp-contact-btn--web" href={webUrl(comp.website)} target="_blank" rel="noopener noreferrer"><Globe size={15} /> Website</a>}
                </div>
              </div>

              <form className="erp-card" onSubmit={submitActivity} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h3 style={{ margin: 0, fontSize: 15 }}>Log Marketing Activity</h3>
                <div className="erp-form-grid">
                  <div className="erp-field"><label>Activity Type</label>
                    <select className="erp-select" value={form.activityType} onChange={(e) => setForm({ ...form, activityType: e.target.value })}>
                      <option value="OUTREACH">Outreach</option>
                      <option value="FOLLOW_UP">Follow-up</option>
                      <option value="DEMO_MEETING">Demo / Meeting</option>
                      <option value="PROPOSAL">Proposal</option>
                    </select>
                  </div>
                  <div className="erp-field"><label>Contact Method</label>
                    <select className="erp-select" value={form.contactMethod} onChange={(e) => setForm({ ...form, contactMethod: e.target.value })}>
                      <option value="EMAIL">Email</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="CALL">Phone Call</option>
                      <option value="MEETING">Meeting</option>
                    </select>
                  </div>
                  <div className="erp-field"><label>Activity Date</label><input type="date" className="erp-input" value={form.activityDate} onChange={(e) => setForm({ ...form, activityDate: e.target.value })} /></div>
                  <div className="erp-field"><label>Marketing Status (DB-driven) *</label>
                    <select className="erp-select" value={form.statusCode} onChange={(e) => setForm({ ...form, statusCode: e.target.value })}>
                      {marketingStatuses.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="erp-field"><label>Project Interest</label>
                    <select className="erp-select" value={form.projectInterest} onChange={(e) => setForm({ ...form, projectInterest: e.target.value })}>
                      <option value="">Select Project Type</option>
                      {(fields.project_type || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="erp-field"><label>Next Follow-up Date (optional)</label><input type="date" className="erp-input" value={form.nextFollowupDate} onChange={(e) => setForm({ ...form, nextFollowupDate: e.target.value })} /></div>
                  {form.nextFollowupDate && (
                    <div className="erp-field"><label>Next Follow-up Time</label><input type="time" className="erp-input" value={form.nextFollowupTime} onChange={(e) => setForm({ ...form, nextFollowupTime: e.target.value })} /></div>
                  )}
                </div>

                <div style={{ padding: 12, borderRadius: 10, background: 'var(--erp-surface-2)', border: '1px solid var(--erp-border)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <UserCheck size={14} color="var(--erp-primary)" /> Update Contact Details (Optional — saves to Company DB)
                  </div>
                  <div className="erp-form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
                    <div className="erp-field"><label>Contact Person</label><input className="erp-input" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></div>
                    <div className="erp-field"><label>Designation</label><input className="erp-input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
                    <div className="erp-field"><label>WhatsApp</label><input className="erp-input" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></div>
                    <div className="erp-field"><label>Email</label><input className="erp-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  </div>
                </div>

                <div className="erp-field"><label>Discussion Summary</label><textarea className="erp-textarea" rows={2} value={form.discussionSummary} onChange={(e) => setForm({ ...form, discussionSummary: e.target.value })} placeholder="Summarize outreach, response, or meeting notes…" /></div>
                <div className="erp-field"><label>Remarks</label><input className="erp-input" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} /></div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="erp-btn erp-btn--primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Marketing Activity'}
                  </button>
                </div>
              </form>

              <div className="erp-card">
                <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Activity History — {comp.name}</h3>
                {history.length === 0 ? (
                  <div style={{ fontSize: 13, color: 'var(--erp-dim)' }}>No marketing activities logged yet for {comp.name}.</div>
                ) : (
                  <div className="erp-table-wrap">
                    <table className="erp-table">
                      <thead><tr><th>Date</th><th>Method</th><th>Status</th><th>Next Follow-up</th><th>Summary</th></tr></thead>
                      <tbody>
                        {history.map((h) => (
                          <tr key={h._id}>
                            <td style={{ whiteSpace: 'nowrap' }}>{fmtDateTime(h.createdAt)}</td>
                            <td>{h.contactMethod}</td>
                            <td><StatusBadge status={h.statusCode} /></td>
                            <td>{fmtDate(h.nextFollowupDate)}</td>
                            <td>{h.discussionSummary || h.remarks || '—'}</td>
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

export function MarketingActivitiesPage() {
  const { toast } = useErp();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/marketing/history?page=${page}&pageSize=25`)
      .then((res) => { setRows(res.data || []); setMeta(res.meta); })
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="erp-card">
      <div className="erp-card__head"><h2 className="erp-card__title">Marketing Activity Log</h2></div>
      {loading ? (
        <SkeletonRows />
      ) : rows.length === 0 ? (
        <EmptyState title="No marketing activities recorded" />
      ) : (
        <>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead><tr><th>Date</th><th>Token</th><th>Company</th><th>Method</th><th>Status</th><th>Next Follow-up</th><th>Summary</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r._id}>
                    <td>{fmtDateTime(r.createdAt)}</td>
                    <td>{r.tokenId?.tokenNo || '—'}</td>
                    <td><strong>{r.companyId?.name || '—'}</strong></td>
                    <td>{r.contactMethod}</td>
                    <td><StatusBadge status={r.statusCode} /></td>
                    <td>{fmtDate(r.nextFollowupDate)}</td>
                    <td>{r.discussionSummary || r.remarks || '—'}</td>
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
