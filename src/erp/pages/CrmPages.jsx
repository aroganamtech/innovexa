import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRightCircle,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  Modal,
  Pagination,
  SkeletonRows,
  StatusBadge,
  fmtDate,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

// ==================== CLIENT & PRE-CLIENT MANAGEMENT ====================
const PRE_CLIENT_STAGES = [
  ['', 'All Pre-Clients'],
  ['INTERESTED', 'Interested / Enquiry'],
  ['FOLLOWING', 'In Discussion / Follow-up'],
];

const CLIENT_STAGES = [
  ['', 'All Clients'],
  ['CONFIRMED', 'Confirmed'],
  ['CONVERTED', 'Converted'],
  ['CLOSED', 'Closed'],
];

export function PreClientsPage() {
  return <ClientsPage mode="pre-clients" />;
}

export function ClientsPage({ mode: explicitMode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, fields, toast, getOptionLabel } = useErp();

  const isPreClient =
    explicitMode === 'pre-clients' ||
    (!explicitMode && location.pathname.includes('/pre-clients'));

  const roleBase =
    user?.role === 'SUPER_ADMIN'
      ? 'super-admin'
      : user?.role === 'TELECALLING'
      ? 'telecalling'
      : 'marketing';

  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({});
  const [meta, setMeta] = useState(null);
  const [stage, setStage] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [detail, setDetail] = useState(null);
  const [scopeForm, setScopeForm] = useState({
    projectTitle: '',
    category: '',
    description: '',
    requiredFeaturesText: '',
    technologyPreferences: '',
    expectedBudget: '',
    expectedDeliveryDate: '',
    scopeStatus: 'REQUESTED',
    notes: '',
  });

  const [addOpen, setAddOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    clientName: '',
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    projectType: '',
    estimatedBudget: '',
    category: isPreClient ? 'INTERESTED' : 'CONFIRMED',
    remarks: '',
  });

  // Follow-up tab filter for Pre-Clients
  const [followupTab, setFollowupTab] = useState('all');

  // Follow-up modal state
  const [followupModalTarget, setFollowupModalTarget] = useState(null);
  const [followupFormData, setFollowupFormData] = useState({
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '11:00',
    followupType: 'CALL',
    nextAction: 'Follow-up discussion',
    remarks: '',
  });
  const [followupSaving, setFollowupSaving] = useState(false);

  // Delete & Trash modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Reset stage and page on mode switch
  useEffect(() => {
    setStage('');
    setFollowupTab('all');
    setPage(1);
    setNewClient((prev) => ({
      ...prev,
      category: isPreClient ? 'INTERESTED' : 'CONFIRMED',
    }));
  }, [isPreClient]);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(p), pageSize: '25' });
      qs.set('clientType', isPreClient ? 'pre-client' : 'client');
      if (isPreClient && followupTab && followupTab !== 'all') {
        qs.set('followupView', followupTab);
      }
      if (stage) qs.set('category', stage);
      if (search) qs.set('search', search);

      const res = await api.get(`/clients?${qs.toString()}`);
      setItems(res.data?.items || []);
      setCounts(res.data?.pipelineCounts || {});
      setMeta(res.meta);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page, stage, isPreClient, followupTab]);

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/clients/${id}`);
      setDetail(res.data);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const updateStage = async (clientId, nextCategory) => {
    try {
      await api.patch(`/clients/${clientId}`, { category: nextCategory });
      toast(`Status moved to ${nextCategory}. History preserved.`, 'success');
      await openDetail(clientId);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openFollowupModal = (client) => {
    setFollowupModalTarget(client);
    setFollowupFormData({
      scheduledDate: client.latestFollowup?.scheduledDate
        ? new Date(client.latestFollowup.scheduledDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      scheduledTime: client.latestFollowup?.scheduledTime || '11:00',
      followupType: client.latestFollowup?.followupType || 'CALL',
      nextAction: client.latestFollowup?.nextAction || 'Follow-up discussion',
      remarks: client.latestFollowup?.remarks || '',
    });
  };

  const saveFollowup = async (e) => {
    e.preventDefault();
    if (!followupModalTarget) return;
    setFollowupSaving(true);
    try {
      await api.post(`/clients/${followupModalTarget.id}/followups`, followupFormData);
      toast(`Follow-up scheduled for ${followupModalTarget.companyName}.`, 'success');
      setFollowupModalTarget(null);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setFollowupSaving(false);
    }
  };

  const completeFollowup = async (client) => {
    if (!client.latestFollowup?.id) return;
    try {
      await api.patch(`/clients/${client.id}/followups/${client.latestFollowup.id}`, {
        statusCode: 'COMPLETED',
      });
      toast(`Follow-up for ${client.companyName} marked Completed!`, 'success');
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const convertToClient = async (cli) => {
    if (
      !window.confirm(
        `Convert "${cli.companyName}" (${cli.contactPerson || cli.clientName || 'Contact'}) from Pre-Client to Confirmed Client?`
      )
    ) {
      return;
    }
    try {
      await api.post(`/clients/${cli.id}/convert`);
      toast(`"${cli.companyName}" promoted to Confirmed Client!`, 'success');
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleOpenDelete = (item) => {
    setDeleteTarget(item);
    setDeleteReason('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (!deleteReason.trim()) {
      toast('Please provide a reason for moving to Trash', 'error');
      return;
    }
    setDeleteBusy(true);
    try {
      await api.delete(`/clients/${deleteTarget.id}`, {
        data: { reason: deleteReason.trim() },
      });
      toast(
        `${isPreClient ? 'Pre-Client' : 'Client'} moved to Trash. You can restore it anytime from Trash.`,
        'success'
      );
      setDeleteTarget(null);
      setDeleteReason('');
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleteBusy(false);
    }
  };

  const addScope = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/clients/${detail.id}/projects`, {
        projectTitle: scopeForm.projectTitle,
        category: scopeForm.category,
        description: scopeForm.description,
        requiredFeatures: scopeForm.requiredFeaturesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        technologyPreferences: scopeForm.technologyPreferences,
        expectedBudget: scopeForm.expectedBudget,
        expectedDeliveryDate: scopeForm.expectedDeliveryDate || null,
        scopeStatus: scopeForm.scopeStatus,
        notes: scopeForm.notes,
      });
      toast('Project scope added.', 'success');
      setScopeForm({
        projectTitle: '',
        category: '',
        description: '',
        requiredFeaturesText: '',
        technologyPreferences: '',
        expectedBudget: '',
        expectedDeliveryDate: '',
        scopeStatus: 'REQUESTED',
        notes: '',
      });
      openDetail(detail.id);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const createClient = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clients', newClient);
      toast(`${isPreClient ? 'Pre-Client' : 'Client'} created successfully.`, 'success');
      setAddOpen(false);
      setNewClient({
        clientName: '',
        companyName: '',
        contactPerson: '',
        phone: '',
        email: '',
        projectType: '',
        estimatedBudget: '',
        category: isPreClient ? 'INTERESTED' : 'CONFIRMED',
        remarks: '',
      });
      load(1);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const activeStages = isPreClient ? PRE_CLIENT_STAGES : CLIENT_STAGES;

  return (
    <>
      {/* Top Segmented Switcher & Stage Tabs */}
      <div className="erp-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
            flexWrap: 'wrap',
            gap: 12,
            borderBottom: '1px solid var(--erp-border)',
            paddingBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className={`erp-btn ${!isPreClient ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
              onClick={() => navigate(`/erp/${roleBase}/clients`)}
            >
              <Briefcase size={16} /> Clients ({counts.clients || 0})
            </button>
            <button
              type="button"
              className={`erp-btn ${isPreClient ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
              onClick={() => navigate(`/erp/${roleBase}/pre-clients`)}
            >
              <UserCheck size={16} /> Pre-Clients ({counts.preClients || 0})
            </button>
          </div>
          <div style={{ fontSize: 13, color: 'var(--erp-dim)' }}>
            {isPreClient
              ? 'Prospective enquiries, leads & follow-up callbacks before project confirmation'
              : 'Confirmed & converted active clients with deliverables'}
          </div>
        </div>

        {/* Stage / Follow-up Tabs */}
        <div className="erp-tabs" style={{ marginBottom: 12 }}>
          {isPreClient ? (
            <>
              {[
                ['all', `All Pre-Clients (${counts.preClients || 0})`],
                ['today', `Due Today (${counts.today || 0})`],
                ['upcoming', `Upcoming (${counts.upcoming || 0})`],
                ['overdue', `Overdue (${counts.overdue || 0})`],
                ['completed', `Completed (${counts.completed || 0})`],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`erp-tab${followupTab === key ? ' is-active' : ''}`}
                  onClick={() => {
                    setFollowupTab(key);
                    setPage(1);
                  }}
                >
                  {label}
                </button>
              ))}
            </>
          ) : (
            activeStages.map(([code, lbl]) => (
              <button
                key={code}
                type="button"
                className={`erp-tab${stage === code ? ' is-active' : ''}`}
                onClick={() => {
                  setStage(code);
                  setPage(1);
                }}
              >
                {lbl} {code ? `(${counts[code] || 0})` : ''}
              </button>
            ))
          )}
        </div>

        <div className="erp-toolbar">
          <div className="erp-filters">
            <div style={{ position: 'relative' }}>
              <input
                className="erp-input"
                style={{ width: 250, paddingLeft: 34 }}
                placeholder={`Search ${isPreClient ? 'pre-client' : 'client'}, company…`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1)}
              />
              <Search
                size={15}
                style={{ position: 'absolute', left: 10, top: 12, color: 'var(--erp-dim)' }}
              />
            </div>
            <button
              type="button"
              className="erp-btn erp-btn--secondary erp-btn--sm"
              onClick={() => load(1)}
            >
              Search
            </button>
          </div>
          <button
            type="button"
            className="erp-btn erp-btn--primary"
            onClick={() => setAddOpen(true)}
          >
            <Plus size={16} /> {isPreClient ? 'Add Pre-Client' : 'Add Client'}
          </button>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : items.length === 0 ? (
          <EmptyState
            title={`No ${isPreClient ? 'pre-clients' : 'clients'} in this view`}
            subtitle={
              isPreClient
                ? 'Leads with scheduled follow-ups, calls, or enquiries appear here. Schedule follow-ups or convert them to Clients once confirmed!'
                : 'Confirmed, Converted, and Closed clients appear here with full project scopes.'
            }
          />
        ) : (
          <>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  {isPreClient ? (
                    <tr>
                      <th>Pre-Client ID</th>
                      <th>Company</th>
                      <th>Contact Person</th>
                      <th>Phone</th>
                      <th>WhatsApp</th>
                      <th>Next Follow-up</th>
                      <th>Stage</th>
                      <th>Assigned To</th>
                      <th>Actions</th>
                    </tr>
                  ) : (
                    <tr>
                      <th>Client ID</th>
                      <th>Company</th>
                      <th>Client / Contact</th>
                      <th>Project Type</th>
                      <th>Source Token</th>
                      <th>Assigned To</th>
                      <th>Stage</th>
                      <th>Actions</th>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.clientCode}</strong>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.companyName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                          {c.sourceCompanyId?.dataCode
                            ? `Data Bank: ${c.sourceCompanyId.dataCode}`
                            : isPreClient
                            ? 'Direct Pre-Client'
                            : 'Direct Client'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{c.contactPerson || c.clientName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                          {c.email || '—'}
                        </div>
                      </td>

                      {isPreClient ? (
                        <>
                          <td>
                            {c.phone ? (
                              <a
                                href={`tel:${c.phone}`}
                                style={{ color: 'var(--erp-primary)', fontWeight: 500 }}
                              >
                                {c.phone}
                              </a>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            {c.whatsapp || c.phone ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  background: 'rgba(34, 197, 94, 0.1)',
                                  color: '#15803d',
                                  padding: '2px 8px',
                                  borderRadius: 4,
                                  fontWeight: 500,
                                  fontSize: 12,
                                }}
                              >
                                {c.whatsapp || c.phone}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            {c.latestFollowup ? (
                              <div>
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    marginBottom: 3,
                                  }}
                                >
                                  <span style={{ fontWeight: 600, fontSize: 12 }}>
                                    {fmtDate(c.latestFollowup.scheduledDate)} ·{' '}
                                    {c.latestFollowup.scheduledTime}
                                  </span>
                                  <StatusBadge
                                    status={
                                      c.latestFollowup.displayStatus ||
                                      c.latestFollowup.statusCode
                                    }
                                  />
                                </div>
                                <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                                  {c.latestFollowup.nextAction ||
                                    c.latestFollowup.remarks ||
                                    'Follow-up callback'}
                                </div>
                              </div>
                            ) : (
                              <span style={{ color: 'var(--erp-dim)', fontSize: 12 }}>
                                Not Scheduled
                              </span>
                            )}
                          </td>
                          <td>
                            <StatusBadge status={c.category} />
                          </td>
                          <td>
                            <div style={{ fontWeight: 500 }}>
                              {c.assignedEmployeeId?.fullName || '—'}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>
                              {c.assignedEmployeeId?.employeeCode || ''}
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>{getOptionLabel('project_type', c.projectType)}</td>
                          <td>{c.sourceTokenId?.tokenNo || '—'}</td>
                          <td>{c.assignedEmployeeId?.fullName || '—'}</td>
                          <td>
                            <StatusBadge status={c.category} />
                          </td>
                        </>
                      )}

                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            flexWrap: 'wrap',
                          }}
                        >
                          {isPreClient && (
                            <>
                              {/* Follow-up Quick Action */}
                              {c.latestFollowup &&
                              c.latestFollowup.statusCode !== 'COMPLETED' ? (
                                <>
                                  <button
                                    type="button"
                                    className="erp-btn erp-btn--success erp-btn--sm"
                                    onClick={() => completeFollowup(c)}
                                    title="Mark follow-up completed"
                                  >
                                    <CheckCircle2 size={13} /> Complete
                                  </button>
                                  <button
                                    type="button"
                                    className="erp-btn erp-btn--secondary erp-btn--sm"
                                    onClick={() => openFollowupModal(c)}
                                    title="Reschedule follow-up date/time"
                                  >
                                    <CalendarClock size={13} /> Reschedule
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="erp-btn erp-btn--secondary erp-btn--sm"
                                  onClick={() => openFollowupModal(c)}
                                  title="Schedule a follow-up interaction"
                                >
                                  <CalendarClock size={13} /> + Follow-up
                                </button>
                              )}

                              {/* Convert to Client */}
                              <button
                                type="button"
                                className="erp-btn erp-btn--sm"
                                style={{
                                  background: '#10b981',
                                  color: '#fff',
                                  border: 'none',
                                  fontWeight: 600,
                                }}
                                onClick={() => convertToClient(c)}
                                title="Promote Pre-Client to Confirmed Client"
                              >
                                <ArrowRightCircle size={13} /> Convert
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            className="erp-btn erp-btn--primary erp-btn--sm"
                            onClick={() => openDetail(c.id)}
                          >
                            {isPreClient ? 'Details' : 'Manage & Scope'}
                          </button>

                          {user?.role === 'SUPER_ADMIN' && (
                            <button
                              type="button"
                              className="erp-btn erp-btn--danger erp-btn--sm erp-btn--icon"
                              title={`Delete ${isPreClient ? 'Pre-Client' : 'Client'}`}
                              onClick={() => handleOpenDelete(c)}
                            >
                              <Trash2 size={14} />
                            </button>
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

      {/* Client / Pre-Client Detail Modal + Scope */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`${detail?.clientCode || ''} — ${detail?.companyName || ''}`}
        size="lg"
      >
        {detail && (
          <>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['INTERESTED', 'FOLLOWING', 'CONFIRMED', 'CONVERTED', 'CLOSED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`erp-btn erp-btn--sm ${
                      detail.category === st ? 'erp-btn--primary' : 'erp-btn--secondary'
                    }`}
                    onClick={() => updateStage(detail.id, st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 12, color: 'var(--erp-dim)' }}>
                Source record preserved in Data Bank
              </span>
            </div>

            <div className="erp-grid-2">
              <div
                className="erp-card"
                style={{ padding: 14, fontSize: 13, display: 'grid', gap: 4 }}
              >
                <div>
                  <strong>Contact:</strong> {detail.contactPerson || detail.clientName}
                </div>
                <div>
                  <strong>Phone:</strong> {detail.phone || '—'} · <strong>Email:</strong>{' '}
                  {detail.email || '—'}
                </div>
                <div>
                  <strong>Project Type:</strong>{' '}
                  {getOptionLabel('project_type', detail.projectType)}
                </div>
                <div>
                  <strong>Budget / Timeline:</strong> {detail.estimatedBudget || '—'} /{' '}
                  {detail.expectedTimeline || '—'}
                </div>
                <div>
                  <strong>Requirements:</strong> {detail.projectRequirements || '—'}
                </div>
              </div>
              <div className="erp-card" style={{ padding: 14, fontSize: 12.5 }}>
                <h4 style={{ margin: '0 0 8px' }}>Status History</h4>
                {(detail.statusHistory || []).map((h) => (
                  <div
                    key={h._id || h.id}
                    style={{ padding: '4px 0', borderBottom: '1px solid var(--erp-border)' }}
                  >
                    {h.previousStatus ? `${h.previousStatus} → ` : ''}
                    <strong>{h.newStatus}</strong> · {fmtDateTime(h.createdAt)}
                  </div>
                ))}
              </div>
            </div>

            {/* Project Scope Management */}
            <div className="erp-card" style={{ padding: 14 }}>
              <h4 style={{ margin: '0 0 10px' }}>
                Project Scope Management ({detail.projects?.length || 0})
              </h4>
              {(detail.projects || []).map((p) => (
                <div
                  key={p._id || p.id}
                  style={{
                    padding: 10,
                    borderRadius: 9,
                    background: 'var(--erp-surface-2)',
                    marginBottom: 8,
                    fontSize: 12.5,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong>{p.projectTitle}</strong>
                    <StatusBadge status={p.scopeStatus} />
                  </div>
                  <div style={{ color: 'var(--erp-muted)', marginTop: 4 }}>{p.description}</div>
                  <div style={{ color: 'var(--erp-dim)', marginTop: 4 }}>
                    Tech: {p.technologyPreferences || '—'} · Budget: {p.expectedBudget || '—'} ·
                    Delivery: {fmtDate(p.expectedDeliveryDate)}
                  </div>
                </div>
              ))}
              <form onSubmit={addScope} className="erp-form-grid" style={{ marginTop: 10 }}>
                <div className="erp-field">
                  <label>Project Title *</label>
                  <input
                    className="erp-input"
                    required
                    value={scopeForm.projectTitle}
                    onChange={(e) =>
                      setScopeForm({ ...scopeForm, projectTitle: e.target.value })
                    }
                  />
                </div>
                <div className="erp-field">
                  <label>Scope Status</label>
                  <select
                    className="erp-select"
                    value={scopeForm.scopeStatus}
                    onChange={(e) =>
                      setScopeForm({ ...scopeForm, scopeStatus: e.target.value })
                    }
                  >
                    {[
                      'NOT_REQUESTED',
                      'REQUESTED',
                      'AWAITING_CLIENT',
                      'RECEIVED',
                      'UNDER_REVIEW',
                      'FINALIZED',
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="erp-field">
                  <label>Expected Budget</label>
                  <input
                    className="erp-input"
                    value={scopeForm.expectedBudget}
                    onChange={(e) =>
                      setScopeForm({ ...scopeForm, expectedBudget: e.target.value })
                    }
                  />
                </div>
                <div className="erp-field">
                  <label>Delivery Date</label>
                  <input
                    type="date"
                    className="erp-input"
                    value={scopeForm.expectedDeliveryDate}
                    onChange={(e) =>
                      setScopeForm({ ...scopeForm, expectedDeliveryDate: e.target.value })
                    }
                  />
                </div>
                <div className="erp-field">
                  <label>Tech Preferences</label>
                  <input
                    className="erp-input"
                    value={scopeForm.technologyPreferences}
                    onChange={(e) =>
                      setScopeForm({ ...scopeForm, technologyPreferences: e.target.value })
                    }
                  />
                </div>
                <div className="erp-field">
                  <label>Description</label>
                  <input
                    className="erp-input"
                    value={scopeForm.description}
                    onChange={(e) =>
                      setScopeForm({ ...scopeForm, description: e.target.value })
                    }
                  />
                </div>
                <div
                  style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}
                >
                  <button type="submit" className="erp-btn erp-btn--primary erp-btn--sm">
                    Add Project Scope
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </Modal>

      {/* Add Client / Pre-Client Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={isPreClient ? 'Add New Pre-Client' : 'Add New Client'}
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-client-form" className="erp-btn erp-btn--primary">
              {isPreClient ? 'Create Pre-Client' : 'Create Client'}
            </button>
          </>
        }
      >
        <form id="add-client-form" onSubmit={createClient} className="erp-form-grid">
          <div className="erp-field">
            <label>{isPreClient ? 'Pre-Client Name / Contact Person *' : 'Client Name *'}</label>
            <input
              className="erp-input"
              required
              value={newClient.clientName}
              onChange={(e) => setNewClient({ ...newClient, clientName: e.target.value })}
            />
          </div>
          <div className="erp-field">
            <label>Company Name *</label>
            <input
              className="erp-input"
              required
              value={newClient.companyName}
              onChange={(e) => setNewClient({ ...newClient, companyName: e.target.value })}
            />
          </div>
          <div className="erp-field">
            <label>Phone</label>
            <input
              className="erp-input"
              value={newClient.phone}
              onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
            />
          </div>
          <div className="erp-field">
            <label>Email</label>
            <input
              className="erp-input"
              value={newClient.email}
              onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            />
          </div>
          <div className="erp-field">
            <label>Project Type</label>
            <select
              className="erp-select"
              value={newClient.projectType}
              onChange={(e) => setNewClient({ ...newClient, projectType: e.target.value })}
            >
              <option value="">Select</option>
              {(fields.project_type || []).map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="erp-field">
            <label>Stage</label>
            <select
              className="erp-select"
              value={newClient.category}
              onChange={(e) => setNewClient({ ...newClient, category: e.target.value })}
            >
              {isPreClient ? (
                <>
                  <option value="INTERESTED">Interested / Enquiry</option>
                  <option value="FOLLOWING">In Discussion / Follow-up</option>
                </>
              ) : (
                <>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CONVERTED">Converted</option>
                  <option value="CLOSED">Closed</option>
                </>
              )}
            </select>
          </div>
        </form>
      </Modal>

      {/* Move to Trash Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Move ${isPreClient ? 'Pre-Client' : 'Client'} to Trash`}
        size="md"
      >
        {deleteTarget && (
          <div>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--erp-text)' }}>
              Are you sure you want to move <strong>{deleteTarget.companyName}</strong> (
              {deleteTarget.clientCode}) to <strong>Trash</strong>?
            </p>
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                background: 'rgba(59, 130, 246, 0.08)',
                border: '1px solid rgba(59, 130, 246, 0.25)',
                fontSize: 12.5,
                color: 'var(--erp-text)',
                marginBottom: 16,
              }}
            >
              ℹ <strong>Safe Soft Deletion:</strong> The record is moved to Trash and can be
              retrieved anytime. All removal history is recorded in <strong>Removed Log</strong>.
            </div>

            <div className="erp-field" style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>
                Reason for Deletion (Why) <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <textarea
                className="erp-input"
                rows={3}
                placeholder={`Why is this ${isPreClient ? 'pre-client' : 'client'} being moved to trash?`}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="erp-btn erp-btn--secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="erp-btn erp-btn--danger"
                onClick={handleConfirmDelete}
                disabled={deleteBusy || !deleteReason.trim()}
              >
                {deleteBusy ? 'Moving to Trash…' : 'Move to Trash'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule / Reschedule Follow-up Modal */}
      <Modal
        open={Boolean(followupModalTarget)}
        onClose={() => setFollowupModalTarget(null)}
        title={`Schedule Follow-up: ${followupModalTarget?.companyName || ''}`}
        footer={
          <>
            <button
              type="button"
              className="erp-btn erp-btn--secondary"
              onClick={() => setFollowupModalTarget(null)}
              disabled={followupSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="followup-schedule-form"
              className="erp-btn erp-btn--primary"
              disabled={followupSaving}
            >
              {followupSaving ? 'Saving…' : 'Save Follow-up'}
            </button>
          </>
        }
      >
        {followupModalTarget && (
          <form id="followup-schedule-form" onSubmit={saveFollowup} className="erp-form-grid">
            <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
              <label>Pre-Client / Company</label>
              <input
                className="erp-input"
                disabled
                value={`${followupModalTarget.companyName} (${followupModalTarget.clientCode})`}
              />
            </div>
            <div className="erp-field">
              <label>Follow-up Date *</label>
              <input
                type="date"
                className="erp-input"
                required
                value={followupFormData.scheduledDate}
                onChange={(e) =>
                  setFollowupFormData({ ...followupFormData, scheduledDate: e.target.value })
                }
              />
            </div>
            <div className="erp-field">
              <label>Time</label>
              <input
                type="time"
                className="erp-input"
                value={followupFormData.scheduledTime}
                onChange={(e) =>
                  setFollowupFormData({ ...followupFormData, scheduledTime: e.target.value })
                }
              />
            </div>
            <div className="erp-field">
              <label>Follow-up Type</label>
              <select
                className="erp-select"
                value={followupFormData.followupType}
                onChange={(e) =>
                  setFollowupFormData({ ...followupFormData, followupType: e.target.value })
                }
              >
                <option value="CALL">Phone Call</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="EMAIL">Email</option>
                <option value="MEETING">Meeting</option>
              </select>
            </div>
            <div className="erp-field">
              <label>Next Action / Purpose</label>
              <input
                className="erp-input"
                placeholder="e.g. Discuss proposal, Product demo, Quotation review"
                value={followupFormData.nextAction}
                onChange={(e) =>
                  setFollowupFormData({ ...followupFormData, nextAction: e.target.value })
                }
              />
            </div>
            <div className="erp-field" style={{ gridColumn: '1 / -1' }}>
              <label>Discussion Remarks / Notes</label>
              <textarea
                className="erp-input"
                rows={3}
                placeholder="Key points from previous conversation or preparation notes..."
                value={followupFormData.remarks}
                onChange={(e) =>
                  setFollowupFormData({ ...followupFormData, remarks: e.target.value })
                }
              />
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

// ==================== FOLLOW-UP MANAGEMENT (Unified into Pre-Clients) ====================
export function FollowupsPage() {
  const { user } = useErp();
  const roleBase =
    user?.role === 'SUPER_ADMIN'
      ? 'super-admin'
      : user?.role === 'TELECALLING'
      ? 'telecalling'
      : 'marketing';
  return <Navigate to={`/erp/${roleBase}/pre-clients`} replace />;
}

// ==================== REFERENCE MANAGEMENT (Section 13) ====================
export function ReferencesPage() {
  const { user, toast } = useErp();
  const isSuper = user?.role === 'SUPER_ADMIN';
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ referencePersonName: '', companyName: '', phone: '', alternativePhone: '', email: '', relationship: '', remarks: '' });

  const load = async (p = page) => {
    setLoading(true);
    try {
      const res = await api.get(`/references?page=${p}&pageSize=25`);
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
  }, [page]);

  const convertToDataBank = async (ref) => {
    try {
      const res = await api.post(`/references/${ref.id}/convert`);
      toast(`Converted reference ${ref.referenceCode} → Data Bank record ${res.data.company.dataCode}.`, 'success');
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const addRef = async (e) => {
    e.preventDefault();
    try {
      await api.post('/references', form);
      toast('Reference saved.', 'success');
      setAddOpen(false);
      load(1);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <h2 className="erp-card__title">Reference Contacts</h2>
          <button type="button" className="erp-btn erp-btn--primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Reference
          </button>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : rows.length === 0 ? (
          <EmptyState title="No references submitted yet" subtitle="References captured during Telecalling or manually appear here with their source company and employee." />
        ) : (
          <>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead><tr><th>Ref ID</th><th>Reference Contact</th><th>Company</th><th>Source Origin</th><th>Date</th><th>Status</th>{isSuper && <th>Actions</th>}</tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.referenceCode}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.referencePersonName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>{r.phone} {r.email ? `· ${r.email}` : ''}</div>
                      </td>
                      <td>{r.companyName || '—'}</td>
                      <td>
                        <div style={{ fontSize: 12.5 }}>{r.sourceCompanyId?.name || 'Manual'}</div>
                        <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>{r.sourceEmployeeId?.fullName || ''} {r.sourceTokenId?.tokenNo ? `(${r.sourceTokenId.tokenNo})` : ''}</div>
                      </td>
                      <td>{fmtDate(r.referenceDate)}</td>
                      <td>
                        <StatusBadge status={r.statusCode} />
                        {r.convertedCompanyId && <div style={{ fontSize: 11, color: '#10b981' }}>→ {r.convertedCompanyId.dataCode}</div>}
                      </td>
                      {isSuper && (
                        <td>
                          {!r.convertedCompanyId && (
                            <button className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => convertToDataBank(r)}>
                              <ArrowRightCircle size={14} /> Convert to Data Bank
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPage={setPage} />
          </>
        )}
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Reference"
        footer={<><button className="erp-btn erp-btn--secondary" onClick={() => setAddOpen(false)}>Cancel</button><button type="submit" form="add-ref-form" className="erp-btn erp-btn--primary">Save Reference</button></>}
      >
        <form id="add-ref-form" onSubmit={addRef} className="erp-form-grid">
          <div className="erp-field"><label>Reference Person Name *</label><input className="erp-input" required value={form.referencePersonName} onChange={(e) => setForm({ ...form, referencePersonName: e.target.value })} /></div>
          <div className="erp-field"><label>Phone *</label><input className="erp-input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="erp-field"><label>Company Name</label><input className="erp-input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
          <div className="erp-field"><label>Email</label><input className="erp-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="erp-field"><label>Relationship</label><input className="erp-input" value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} /></div>
          <div className="erp-field"><label>Remarks</label><input className="erp-input" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} /></div>
        </form>
      </Modal>
    </>
  );
}
