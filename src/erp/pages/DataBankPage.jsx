import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  AlertTriangle,
  ClipboardCheck,
  Database,
  Building2,
  CheckCircle2,
  Clock,
  Phone,
  User,
  UploadCloud,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ExternalLink,
  MessageCircle,
  Eye,
  Edit,
  Sparkles,
  ArrowUpDown,
} from 'lucide-react';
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
import { COUNTRIES, getStatesForCountry, getDistrictsForState } from '../data/locationData.js';

const EMPTY_COMPANY = {
  name: '',
  companyCategory: '',
  industry: '',
  businessType: '',
  description: '',
  contactPerson: '',
  designation: '',
  primaryPhone: '',
  secondaryPhone: '',
  whatsappNumber: '',
  email: '',
  alternativeEmail: '',
  website: '',
  linkedinUrl: '',
  otherSocialUrl: '',
  address: '',
  city: '',
  district: '',
  state: '',
  country: 'India',
  postalCode: '',
  dataSource: 'MANUAL',
  remarks: '',
};

export function WorkedDataPage() {
  return <DataBankPage mode="worked" />;
}

export default function DataBankPage({ mode: explicitMode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, fields, toast, getOptionLabel } = useErp();
  const isSuper = user?.role === 'SUPER_ADMIN';

  const isWorkedMode =
    explicitMode === 'worked' ||
    (!explicitMode && location.pathname.includes('/worked-data'));

  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({ database: 0, worked: 0, new: 0 });
  const [subTab, setSubTab] = useState('');
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');

  // Add/Edit company modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_COMPANY);
  const [dupWarning, setDupWarning] = useState(null);
  const [saving, setSaving] = useState(false);
  const [nextCodePreview, setNextCodePreview] = useState('DB-....');

  // Company detail modal
  const [detail, setDetail] = useState(null);

  // Bulk upload modal & analysis state
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState(null);
  const [mapping, setMapping] = useState({});
  const [showMapping, setShowMapping] = useState(false);
  const [dryResult, setDryResult] = useState(null);
  const [importDone, setImportDone] = useState(null);
  const [importBusy, setImportBusy] = useState(false);
  const [forceImport, setForceImport] = useState(true);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState('');

  // Soft delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Duplicate queue modal
  const [dupsOpen, setDupsOpen] = useState(false);
  const [dupsList, setDupsList] = useState([]);

  // Sorting state (default: dataCode ASC for proper sequential DB-0001 order)
  const [sortBy, setSortBy] = useState('dataCode');
  const [sortDir, setSortDir] = useState('asc');

  const dbStates = getStatesForCountry(form.country || 'India');
  const dbDistricts = getDistrictsForState(form.state);

  useEffect(() => {
    setSubTab('');
    setPage(1);
    setSearch('');
  }, [isWorkedMode]);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(p), pageSize: '25' });
      qs.set('sortBy', sortBy);
      qs.set('sortDir', sortDir);
      if (isWorkedMode) {
        qs.set('view', 'worked');
        if (subTab) qs.set('outcome', subTab);
      } else {
        if (subTab === 'NEW') qs.set('view', 'new');
      }
      if (search) qs.set('search', search);
      if (sourceFilter) qs.set('source', sourceFilter);
      if (industryFilter) qs.set('industry', industryFilter);

      const res = await api.get(`/data-bank?${qs.toString()}`);
      setRows(res.data || []);
      setMeta(res.meta);
      if (res.meta?.counts) {
        setCounts(res.meta.counts);
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page, sourceFilter, industryFilter, subTab, isWorkedMode, sortBy, sortDir]);

  const openAdd = async () => {
    setEditing(null);
    setForm(EMPTY_COMPANY);
    setDupWarning(null);
    setFormOpen(true);
    try {
      const res = await api.get('/data-bank/next-code');
      if (res.data?.nextDataCode) {
        setNextCodePreview(res.data.nextDataCode);
      }
    } catch {
      // ignore
    }
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ ...EMPTY_COMPANY, ...c });
    setDupWarning(null);
    setFormOpen(true);
  };

  const saveCompany = async (e, forceDuplicate = false) => {
    e?.preventDefault();
    setSaving(true);
    setDupWarning(null);
    try {
      if (editing) {
        await api.patch(`/data-bank/${editing.id}`, form);
        toast('Company record updated.', 'success');
      } else {
        const res = await api.post('/data-bank', { ...form, forceDuplicate });
        const assignedId = res.data?.dataCode || nextCodePreview;
        toast(`Company added to Data Bank with ID ${assignedId}.`, 'success');
      }
      setFormOpen(false);
      load(page);
    } catch (err) {
      if (err.status === 409 && err.fields?.duplicates) {
        setDupWarning(err.fields.duplicates);
      } else {
        toast(err.message, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const openDeleteConfirm = (c) => {
    setDeleteTarget(c);
    setDeleteReason('Moved to Trash from Data Bank');
  };

  const confirmDeleteCompany = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/data-bank/${deleteTarget.id}`, { reason: deleteReason || 'Moved to Trash' });
      toast(`Company "${deleteTarget.name}" moved to Trash.`, 'success');
      setDeleteTarget(null);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const openDetail = async (c) => {
    try {
      const res = await api.get(`/data-bank/${c.id}`);
      setDetail(res.data);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  // ---- Bulk Upload & Analysis Model ----
  const resetImport = () => {
    setImportFile(null);
    setImportPreview(null);
    setMapping({});
    setShowMapping(false);
    setDryResult(null);
    setImportDone(null);
    setPasteMode(false);
    setPasteText('');
  };

  const handlePreviewFile = async (file) => {
    setImportFile(file);
    setDryResult(null);
    setImportDone(null);
    if (!file) return;
    setImportBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.upload('/data-bank/import/preview', fd);
      setImportPreview(res.data);
      setMapping(res.data.suggestedMapping || {});
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setImportBusy(false);
    }
  };

  const handlePastedText = (text) => {
    setPasteText(text);
    if (!text.trim()) return;
    const file = new File([text], 'pasted_databank.csv', { type: 'text/csv' });
    handlePreviewFile(file);
  };

  const reAnalyzeWithMapping = async (customMap = mapping) => {
    if (!importFile) return;
    setImportBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', importFile);
      fd.append('mapping', JSON.stringify(customMap));
      const res = await api.upload('/data-bank/import/preview', fd);
      setImportPreview(res.data);
      setMapping(res.data.suggestedMapping || customMap);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setImportBusy(false);
    }
  };

  const runDryValidation = async () => {
    if (!importFile) return;
    setImportBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', importFile);
      fd.append('mapping', JSON.stringify(mapping));
      fd.append('dryRun', 'true');
      fd.append('forceImport', String(forceImport));
      const res = await api.upload('/data-bank/import', fd);
      setDryResult(res.data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setImportBusy(false);
    }
  };

  const confirmImport = async () => {
    if (!importFile) return;
    setImportBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', importFile);
      fd.append('mapping', JSON.stringify(mapping));
      fd.append('forceImport', String(forceImport));
      const res = await api.upload('/data-bank/import', fd);
      setImportDone(res.data);
      toast(`Imported ${res.data.summary.importedCount} record(s) into Data Bank.`, 'success');
      load(1);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setImportBusy(false);
    }
  };

  const openDuplicates = async () => {
    setDupsOpen(true);
    try {
      const res = await api.get('/data-bank/duplicates');
      setDupsList(res.data || []);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const resolveDup = async (item, action) => {
    try {
      await api.post('/data-bank/duplicates/resolve', {
        action,
        record: item.record,
        existingId: item.existingMatch?._id || null,
        batchId: item.batchId,
        rowNumber: item.rowNumber,
      });
      toast(`Duplicate resolved (${action}).`, 'success');
      setDupsList((prev) => prev.filter((x) => !(x.batchId === item.batchId && x.rowNumber === item.rowNumber)));
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <>
      {/* Top Segmented Switcher & Category Tabs */}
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
              className={`erp-btn ${!isWorkedMode ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
              onClick={() => navigate('/erp/super-admin/databank')}
            >
              <Database size={16} /> Database ({counts.database || 0})
            </button>
            <button
              type="button"
              className={`erp-btn ${isWorkedMode ? 'erp-btn--primary' : 'erp-btn--secondary'}`}
              onClick={() => navigate('/erp/super-admin/worked-data')}
            >
              <ClipboardCheck size={16} /> Worked Data ({counts.worked || 0})
            </button>
          </div>
          <div style={{ fontSize: 13, color: 'var(--erp-dim)' }}>
            {isWorkedMode
              ? 'Companies contacted and worked on by Telecalling & Marketing employees'
              : 'Master database repository with import, deduplication, and export controls'}
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="erp-tabs" style={{ marginBottom: 14 }}>
          {isWorkedMode ? (
            [
              ['', `All Worked Data (${counts.worked || 0})`],
              ['CONFIRM', 'Confirmed / Interested'],
              ['RESCHEDULE', 'Rescheduled / Follow-up'],
              ['NOT_REQUIRED', 'Not Required / Closed'],
              ['REFERENCES', 'References Given'],
              ['COMPLETED', 'Completed Calls'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`erp-tab${subTab === k ? ' is-active' : ''}`}
                onClick={() => {
                  setSubTab(k);
                  setPage(1);
                }}
              >
                {lbl}
              </button>
            ))
          ) : (
            [
              ['', `All Database Records (${counts.database || 0})`],
              ['NEW', `New / Unworked (${counts.new || 0})`],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`erp-tab${subTab === k ? ' is-active' : ''}`}
                onClick={() => {
                  setSubTab(k);
                  setPage(1);
                }}
              >
                {lbl}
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
                placeholder={
                  isWorkedMode
                    ? 'Search worked company, phone…'
                    : 'Search company, phone, email…'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1)}
              />
              <Search
                size={15}
                style={{ position: 'absolute', left: 10, top: 12, color: 'var(--erp-dim)' }}
              />
            </div>
            {!isWorkedMode && (
              <select
                className="erp-select"
                style={{ width: 150 }}
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
              >
                <option value="">All Sources</option>
                {(fields.data_source || []).map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
            <select
              className="erp-select"
              style={{ width: 150 }}
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option value="">All Industries</option>
              {(fields.industry || []).map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="erp-btn erp-btn--secondary erp-btn--sm"
              onClick={() => load(1)}
            >
              Search
            </button>
          </div>

          <div className="erp-filters">
            {isSuper && !isWorkedMode && (
              <>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary erp-btn--sm"
                  onClick={openDuplicates}
                >
                  <AlertTriangle size={14} /> Duplicate Queue
                </button>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary erp-btn--sm"
                  style={{
                    borderColor: 'var(--erp-primary)',
                    color: 'var(--erp-primary)',
                    fontWeight: 600,
                  }}
                  onClick={() => {
                    resetImport();
                    setImportOpen(true);
                  }}
                >
                  <FileSpreadsheet size={15} /> Bulk Upload
                </button>
              </>
            )}
            {isSuper && (
              <>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary erp-btn--sm"
                  onClick={() => api.download('/data-bank/export?format=xlsx', 'data-bank.xlsx').catch((e) => toast(e.message, 'error'))}
                >
                  <Download size={14} /> Export XLSX
                </button>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary erp-btn--sm"
                  onClick={() => api.download('/data-bank/export?format=csv', 'data-bank.csv').catch((e) => toast(e.message, 'error'))}
                >
                  <Download size={14} /> CSV
                </button>
              </>
            )}
            {!isWorkedMode && (
              <button type="button" className="erp-btn erp-btn--primary" onClick={openAdd}>
                <Plus size={16} /> Add Company
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : rows.length === 0 ? (
          <EmptyState
            title={isWorkedMode ? 'No worked data yet' : 'Data Bank is empty'}
            subtitle={
              isWorkedMode
                ? 'When Telecalling and Marketing employees call companies or log progress, worked records appear here automatically.'
                : 'Add a company manually or import an Excel / CSV spreadsheet.'
            }
          />
        ) : (
          <>
            <div className="erp-table-wrap">
              {isWorkedMode ? (
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th
                        style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                        onClick={() => {
                          if (sortBy === 'dataCode') {
                            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('dataCode');
                            setSortDir('asc');
                          }
                          setPage(1);
                        }}
                        title="Click to sort by Data ID"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          Data ID
                          <ArrowUpDown size={13} style={{ opacity: sortBy === 'dataCode' ? 1 : 0.4 }} />
                        </span>
                      </th>
                      <th
                        style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                        onClick={() => {
                          if (sortBy === 'name') {
                            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('name');
                            setSortDir('asc');
                          }
                          setPage(1);
                        }}
                        title="Click to sort by Company Name"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          Company
                          <ArrowUpDown size={13} style={{ opacity: sortBy === 'name' ? 1 : 0.4 }} />
                        </span>
                      </th>
                      <th>Contact Person</th>
                      <th>Worked By</th>
                      <th>Token No</th>
                      <th>Outcome / Status</th>
                      <th>Remarks &amp; Notes</th>
                      <th>Last Activity</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((c) => (
                      <tr key={c.id}>
                        <td style={{ whiteSpace: 'nowrap', width: 110 }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 10px',
                              borderRadius: 6,
                              background: 'rgba(99, 102, 241, 0.08)',
                              border: '1px solid rgba(99, 102, 241, 0.25)',
                              color: 'var(--erp-primary)',
                              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                              fontWeight: 700,
                              fontSize: 12.5,
                              letterSpacing: '0.04em',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {c.dataCode}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{c.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                            {c.industry || 'General'} {c.city ? `· ${c.city}` : ''}
                          </div>
                        </td>
                        <td>
                          <div>{c.contactPerson || '—'}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                            {c.primaryPhone || '—'}
                          </div>
                        </td>
                        <td>
                          {c.assignedEmployeeId ? (
                            <div>
                              <strong>{c.assignedEmployeeId.fullName}</strong>
                              <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>
                                {c.assignedEmployeeId.role}
                              </div>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--erp-dim)', fontSize: 12 }}>Assigned</span>
                          )}
                        </td>
                        <td>
                          {c.currentTokenId?.tokenNo ? (
                            <span style={{ fontWeight: 600, color: 'var(--erp-primary)' }}>
                              {c.currentTokenId.tokenNo}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          <StatusBadge status={c.currentStatus} />
                        </td>
                        <td style={{ maxWidth: 220 }}>
                          <div
                            style={{
                              fontSize: 12.5,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={c.remarks || 'No remarks recorded'}
                          >
                            {c.remarks || '—'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: 12 }}>{fmtDateTime(c.updatedAt)}</div>
                        </td>
                        <td>
                          <button
                            className="erp-btn erp-btn--secondary erp-btn--sm"
                            onClick={() => openDetail(c)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th
                        style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                        onClick={() => {
                          if (sortBy === 'dataCode') {
                            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('dataCode');
                            setSortDir('asc');
                          }
                          setPage(1);
                        }}
                        title="Click to sort by Data ID"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          Data ID
                          <ArrowUpDown size={13} style={{ opacity: sortBy === 'dataCode' ? 1 : 0.4 }} />
                        </span>
                      </th>
                      <th
                        style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                        onClick={() => {
                          if (sortBy === 'name') {
                            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortBy('name');
                            setSortDir('asc');
                          }
                          setPage(1);
                        }}
                        title="Click to sort by Company Name"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          Company
                          <ArrowUpDown size={13} style={{ opacity: sortBy === 'name' ? 1 : 0.4 }} />
                        </span>
                      </th>
                      <th>Phone</th>
                      <th>WhatsApp</th>
                      <th>Email</th>
                      <th>Website</th>
                      <th>Source</th>
                      <th>Assigned</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((c) => (
                      <tr key={c.id}>
                        <td style={{ whiteSpace: 'nowrap', width: 110 }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 10px',
                              borderRadius: 6,
                              background: 'rgba(99, 102, 241, 0.08)',
                              border: '1px solid rgba(99, 102, 241, 0.25)',
                              color: 'var(--erp-primary)',
                              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                              fontWeight: 700,
                              fontSize: 12.5,
                              letterSpacing: '0.04em',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {c.dataCode}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--erp-text)' }}>{c.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 2 }}>
                            {c.address || [c.city, c.state].filter(Boolean).join(', ') || '—'}
                          </div>
                        </td>
                        <td>
                          {c.primaryPhone ? (
                            <div>
                              <a
                                href={`tel:${c.primaryPhone}`}
                                style={{
                                  color: 'var(--erp-text)',
                                  textDecoration: 'none',
                                  fontWeight: 500,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                }}
                              >
                                <Phone size={12} style={{ color: 'var(--erp-primary)' }} />
                                {c.primaryPhone}
                              </a>
                              {c.secondaryPhone && (
                                <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>
                                  Alt: {c.secondaryPhone}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: 'var(--erp-dim)' }}>—</span>
                          )}
                        </td>
                        <td>
                          {c.whatsappNumber ? (
                            <a
                              href={`https://wa.me/${c.whatsappNumber.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                color: '#10b981',
                                fontWeight: 500,
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                              title="Open WhatsApp chat"
                            >
                              <MessageCircle size={13} color="#10b981" />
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
                              style={{ color: 'var(--erp-text)', textDecoration: 'none', fontSize: 12.5 }}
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
                              style={{
                                color: 'var(--erp-primary)',
                                textDecoration: 'none',
                                fontWeight: 500,
                                fontSize: 12.5,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                              title={c.website}
                            >
                              {c.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                              <ExternalLink size={11} />
                            </a>
                          ) : (
                            <span style={{ color: 'var(--erp-dim)' }}>—</span>
                          )}
                        </td>
                        <td>
                          {['BULK_UPLOAD', 'EXCEL_UPLOAD', 'CSV_UPLOAD'].includes(c.dataSource) ? (
                            <span
                              className="erp-badge"
                              style={{
                                background: 'rgba(139, 92, 246, 0.12)',
                                color: '#8b5cf6',
                                border: '1px solid rgba(139, 92, 246, 0.3)',
                                fontWeight: 600,
                                fontSize: 11,
                              }}
                            >
                              Bulk Upload
                            </span>
                          ) : c.dataSource === 'MANUAL' ? (
                            <span
                              className="erp-badge"
                              style={{
                                background: 'rgba(59, 130, 246, 0.12)',
                                color: '#3b82f6',
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                fontWeight: 600,
                                fontSize: 11,
                              }}
                            >
                              Manual
                            </span>
                          ) : (
                            <StatusBadge
                              status={c.dataSource}
                              label={getOptionLabel('data_source', c.dataSource)}
                            />
                          )}
                        </td>
                        <td>
                          {c.assignedEmployeeId ? (
                            <div style={{ fontSize: 12 }}>
                              <strong>{c.assignedEmployeeId.fullName}</strong>
                              {c.assignedEmployeeId.employeeCode && (
                                <div style={{ fontSize: 11, color: 'var(--erp-dim)', fontFamily: 'ui-monospace, monospace' }}>
                                  {c.assignedEmployeeId.employeeCode}
                                </div>
                              )}
                              <div style={{ color: 'var(--erp-dim)' }}>
                                {c.currentTokenId?.tokenNo || ''}
                              </div>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--erp-dim)', fontSize: 12 }}>
                              Unassigned
                            </span>
                          )}
                        </td>
                        <td>
                          <StatusBadge status={c.currentStatus} />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 5 }}>
                            <button
                              className="erp-btn erp-btn--secondary erp-btn--sm"
                              onClick={() => openDetail(c)}
                              title="View details"
                            >
                              View
                            </button>
                            {isSuper && (
                              <>
                                <button
                                  className="erp-btn erp-btn--secondary erp-btn--sm"
                                  onClick={() => openEdit(c)}
                                  title="Edit company"
                                >
                                  Edit
                                </button>
                                <button
                                  className="erp-btn erp-btn--secondary erp-btn--sm"
                                  onClick={() => openDeleteConfirm(c)}
                                  title="Move to Trash"
                                  style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                                >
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
              )}
            </div>
            <Pagination meta={meta} onPage={setPage} />
          </>
        )}
      </div>

      {/* Add/Edit Company Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Company — ${editing.dataCode}` : 'Add Company to Data Bank'}
        size="lg"
        footer={
          <>
            <button type="button" className="erp-btn erp-btn--secondary" onClick={() => setFormOpen(false)}>Cancel</button>
            <button type="submit" form="company-form" className="erp-btn erp-btn--primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Save Company'}
            </button>
          </>
        }
      >
        {dupWarning && (
          <div style={{ padding: 14, borderRadius: 10, background: 'rgba(245,158,11,.14)', border: '1px solid rgba(245,158,11,.45)' }}>
            <strong style={{ display: 'block', marginBottom: 6 }}>Potential Duplicate Detected (never merged automatically):</strong>
            {dupWarning.map((d, i) => (
              <div key={i} style={{ fontSize: 12.5, marginBottom: 4 }}>
                • <strong>{d.existing.dataCode} — {d.existing.name}</strong> ({d.existing.primaryPhone || d.existing.email}) — Signals: <em>{d.signals.join(', ')}</em>
              </div>
            ))}
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <button type="button" className="erp-btn erp-btn--warn erp-btn--sm" onClick={() => saveCompany(null, true)}>
                Keep Both & Save Anyway
              </button>
              <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => setDupWarning(null)}>
                Edit Details
              </button>
            </div>
          </div>
        )}

        <form id="company-form" onSubmit={(e) => saveCompany(e, false)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h4 style={{ margin: 0, fontSize: 13, color: 'var(--erp-primary)' }}>Basic Information</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--erp-dim)' }}>
                  {editing ? 'Data ID:' : 'Assigned Data ID:'}
                </span>
                <span
                  style={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    fontWeight: 700,
                    fontSize: 12.5,
                    padding: '2px 9px',
                    borderRadius: 6,
                    background: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    color: 'var(--erp-primary)',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {editing ? editing.dataCode : `${nextCodePreview} (Auto)`}
                </span>
              </div>
            </div>
            <div className="erp-form-grid">
              <div className="erp-field"><label>Company Name *</label><input className="erp-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="erp-field"><label>Company Category</label>
                <select className="erp-select" value={form.companyCategory} onChange={(e) => setForm({ ...form, companyCategory: e.target.value })}>
                  <option value="">Select Category</option>
                  {(fields.company_category || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                </select>
              </div>
              <div className="erp-field"><label>Industry</label>
                <select className="erp-select" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })}>
                  <option value="">Select Industry</option>
                  {(fields.industry || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                </select>
              </div>
              <div className="erp-field"><label>Business Type</label>
                <select className="erp-select" value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })}>
                  <option value="">Select Type</option>
                  {(fields.business_type || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--erp-primary)' }}>Contact & Online Information</h4>
            <div className="erp-form-grid">
              <div className="erp-field"><label>Contact Person</label><input className="erp-input" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></div>
              <div className="erp-field"><label>Designation</label><input className="erp-input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
              <div className="erp-field"><label>Primary Phone</label><input className="erp-input" value={form.primaryPhone} onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })} /></div>
              <div className="erp-field"><label>Secondary Phone</label><input className="erp-input" value={form.secondaryPhone} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} /></div>
              <div className="erp-field"><label>WhatsApp Number</label><input className="erp-input" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></div>
              <div className="erp-field"><label>Email</label><input type="email" className="erp-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="erp-field"><label>Alternative Email</label><input type="email" className="erp-input" value={form.alternativeEmail} onChange={(e) => setForm({ ...form, alternativeEmail: e.target.value })} /></div>
              <div className="erp-field"><label>Website</label><input className="erp-input" placeholder="https://example.com" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
              <div className="erp-field"><label>LinkedIn URL</label><input className="erp-input" value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} /></div>
              <div className="erp-field"><label>Other Social URL</label><input className="erp-input" value={form.otherSocialUrl} onChange={(e) => setForm({ ...form, otherSocialUrl: e.target.value })} /></div>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--erp-primary)' }}>Location & Data Tracking</h4>
            <div className="erp-form-grid">
              <div className="erp-field">
                <label>Country</label>
                <select
                  className="erp-select"
                  value={form.country || 'India'}
                  onChange={(e) => {
                    const c = e.target.value;
                    setForm((prev) => ({ ...prev, country: c, state: '', district: '' }));
                  }}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="erp-field">
                <label>State</label>
                <select
                  className="erp-select"
                  value={form.state || ''}
                  onChange={(e) => {
                    const s = e.target.value;
                    setForm((prev) => ({ ...prev, state: s, district: '' }));
                  }}
                >
                  <option value="">Select State</option>
                  {dbStates.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                  {form.state && !dbStates.includes(form.state) && (
                    <option value={form.state}>{form.state}</option>
                  )}
                </select>
              </div>
              <div className="erp-field">
                <label>District</label>
                <select
                  className="erp-select"
                  value={form.district || ''}
                  disabled={!form.state}
                  onChange={(e) => setForm((prev) => ({ ...prev, district: e.target.value }))}
                >
                  <option value="">{form.state ? 'Select District' : 'Select State first'}</option>
                  {dbDistricts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                  {form.district && !dbDistricts.includes(form.district) && (
                    <option value={form.district}>{form.district}</option>
                  )}
                </select>
              </div>
              <div className="erp-field"><label>City</label><input className="erp-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
              <div className="erp-field"><label>Postal Code</label><input className="erp-input" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} /></div>
              <div className="erp-field"><label>Address</label><input className="erp-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              <div className="erp-field"><label>Data Source</label>
                <select className="erp-select" value={form.dataSource} onChange={(e) => setForm({ ...form, dataSource: e.target.value })}>
                  {(fields.data_source || []).map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                </select>
              </div>
            </div>
            <div className="erp-field" style={{ marginTop: 10 }}>
              <label>Remarks / Company Description</label>
              <textarea className="erp-textarea" rows={2} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>
        </form>
      </Modal>

      {/* Bulk Upload & Data Analysis Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Bulk Upload & Data Analysis Model"
        size="xl"
        footer={
          importDone ? (
            <button
              type="button"
              className="erp-btn erp-btn--primary"
              onClick={() => {
                setImportOpen(false);
                load(1);
              }}
            >
              Done &amp; View in Database
            </button>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <div style={{ fontSize: 12, color: 'var(--erp-dim)' }}>
                {importPreview && `Total: ${importPreview.totalRows} row(s) detected in ${importPreview.fileName}`}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary"
                  onClick={() => setImportOpen(false)}
                >
                  Cancel
                </button>
                {importPreview && (
                  <>
                    <button
                      type="button"
                      className="erp-btn erp-btn--secondary"
                      onClick={runDryValidation}
                      disabled={importBusy}
                    >
                      {importBusy ? 'Validating…' : 'Validate Full File (Dry Run)'}
                    </button>
                    <button
                      type="button"
                      className="erp-btn erp-btn--primary"
                      onClick={confirmImport}
                      disabled={importBusy}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <UploadCloud size={16} />
                      {importBusy
                        ? 'Bulk Uploading & Indexing…'
                        : `Confirm & Bulk Upload (${importPreview.analysis?.validCount ?? importPreview.totalRows} records)`}
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        }
      >
        {/* Input Mode Tabs: File Upload vs. Paste CSV */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
          <button
            type="button"
            className={`erp-btn ${!pasteMode ? 'erp-btn--primary' : 'erp-btn--secondary'} erp-btn--sm`}
            onClick={() => setPasteMode(false)}
          >
            <UploadCloud size={14} /> Upload XLSX / CSV File
          </button>
          <button
            type="button"
            className={`erp-btn ${pasteMode ? 'erp-btn--primary' : 'erp-btn--secondary'} erp-btn--sm`}
            onClick={() => setPasteMode(true)}
          >
            <FileSpreadsheet size={14} /> Paste CSV / Spreadsheet Text
          </button>
        </div>

        {/* Upload Drop Area or Paste Textarea */}
        {!pasteMode ? (
          <div
            style={{
              border: '2px dashed var(--erp-border)',
              borderRadius: 12,
              padding: '24px 16px',
              textAlign: 'center',
              background: 'var(--erp-card-bg)',
              cursor: 'pointer',
              position: 'relative',
              marginBottom: 16,
              transition: 'border-color 0.2s ease',
            }}
          >
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                cursor: 'pointer',
                width: '100%',
                height: '100%',
              }}
              onChange={(e) => handlePreviewFile(e.target.files?.[0])}
            />
            <UploadCloud size={40} style={{ color: 'var(--erp-primary)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--erp-text)' }}>
              {importFile ? `Selected: ${importFile.name}` : 'Click to select or drag & drop XLSX, XLS, or CSV data file'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--erp-dim)', marginTop: 4, maxWidth: 600, marginInline: 'auto' }}>
              Dual phone numbers in one area (e.g. <code>9876543210 / 9123456789</code>) are automatically parsed into <strong>Phone (1st Number)</strong> and <strong>WhatsApp (2nd Number)</strong>.
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: 16 }}>
            <textarea
              className="erp-textarea"
              rows={5}
              placeholder="Paste your CSV or spreadsheet rows here (e.g. Name, Address, Email ID's, Mobile No, Line of Activity)..."
              value={pasteText}
              onChange={(e) => handlePastedText(e.target.value)}
              style={{ fontFamily: 'monospace', fontSize: 12 }}
            />
            <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 4 }}>
              As soon as you paste your data, the analysis model parses and validates all columns automatically.
            </div>
          </div>
        )}

        {importPreview && !importDone && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Analysis Metrics */}
            <div className="erp-kpi-grid">
              <div className="erp-kpi">
                <span className="erp-kpi__val">{importPreview.totalRows}</span>
                <span className="erp-kpi__label">Total File Rows</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#10b981' }}>
                <span className="erp-kpi__val">{importPreview.analysis?.validCount ?? importPreview.totalRows}</span>
                <span className="erp-kpi__label">Ready for Upload</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#8b5cf6' }}>
                <span className="erp-kpi__val">{importPreview.analysis?.splitPhoneCount || 0}</span>
                <span className="erp-kpi__label">Dual Phones Auto-Split</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#f59e0b' }}>
                <span className="erp-kpi__val">{dryResult?.summary?.duplicateCount ?? 0}</span>
                <span className="erp-kpi__label">Potential Duplicates</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#ef4444' }}>
                <span className="erp-kpi__val">{importPreview.analysis?.invalidCount ?? 0}</span>
                <span className="erp-kpi__label">Invalid Format</span>
              </div>
            </div>

            {/* Smart Detection Banner & Force Import Checkbox */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 8,
                background: 'rgba(139, 92, 246, 0.08)',
                border: '1px solid rgba(139, 92, 246, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: 12.5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sparkles size={18} color="#8b5cf6" style={{ flexShrink: 0 }} />
                <div>
                  <strong>Intelligent Analysis Model Active:</strong> Columns mapped to Company Name, Address, Mail ID, and Phone Number. Dual numbers in the phone cell are automatically separated into <strong>Phone</strong> (1st Number) and <strong>WhatsApp</strong> (2nd Number). Data IDs (DB-xxxx) will be auto-assigned with Source set to <strong>Bulk Upload</strong>.
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none', marginTop: 4, fontWeight: 500, color: 'var(--erp-text)' }}>
                <input
                  type="checkbox"
                  checked={forceImport}
                  onChange={(e) => setForceImport(e.target.checked)}
                />
                <span><strong>Import all valid rows</strong> (including duplicate candidates from sister firms/dealers)</span>
              </label>
            </div>

            {/* Optional Column Mapping Toggle */}
            <div style={{ border: '1px solid var(--erp-border)', borderRadius: 8, overflow: 'hidden' }}>
              <button
                type="button"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--erp-card-bg)',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 13,
                  color: 'var(--erp-text)',
                }}
                onClick={() => setShowMapping((prev) => !prev)}
              >
                <span>⚙️ Review / Adjust Column Mappings ({Object.keys(mapping).length} fields auto-mapped)</span>
                {showMapping ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {showMapping && (
                <div style={{ padding: 14, background: 'var(--erp-bg)', borderTop: '1px solid var(--erp-border)' }}>
                  <div className="erp-form-grid" style={{ marginBottom: 12 }}>
                    {[
                      ['name', 'Company Name *'],
                      ['primaryPhone', 'Phone (Dual Area)'],
                      ['whatsappNumber', 'WhatsApp Number'],
                      ['email', 'Mail ID / Email'],
                      ['website', 'Website'],
                      ['address', 'Address'],
                      ['city', 'City'],
                      ['industry', 'Industry'],
                      ['contactPerson', 'Contact Person'],
                    ].map(([dbField, lbl]) => (
                      <div key={dbField} className="erp-field">
                        <label>{lbl}</label>
                        <select
                          className="erp-select"
                          value={mapping[dbField] || ''}
                          onChange={(e) => {
                            const updated = { ...mapping, [dbField]: e.target.value };
                            setMapping(updated);
                          }}
                        >
                          <option value="">— Ignore / None —</option>
                          {importPreview.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="erp-btn erp-btn--secondary erp-btn--sm"
                    onClick={() => reAnalyzeWithMapping(mapping)}
                    disabled={importBusy}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <RefreshCw size={13} className={importBusy ? 'spin' : ''} />
                    Re-Analyze with Custom Mappings
                  </button>
                </div>
              )}
            </div>

            {/* Live Data Analysis Preview Table (Target Database Format) */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h4 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--erp-text)' }}>
                  Live Data Analysis Preview (Target Database Structure)
                </h4>
                <span style={{ fontSize: 11.5, color: 'var(--erp-dim)' }}>
                  Showing first {importPreview.previewRows?.length || 0} sample rows
                </span>
              </div>
              <div className="erp-table-wrap" style={{ maxHeight: 280 }}>
                <table className="erp-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>Data ID</th>
                      <th>Company</th>
                      <th>Phone</th>
                      <th>WhatsApp</th>
                      <th>Email</th>
                      <th>Website</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(importPreview.previewRows || []).map((p, idx) => (
                      <tr key={idx}>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--erp-primary)' }}>
                            {p.dataCodePreview || `DB-${String(idx + 1).padStart(4, '0')} (Auto)`}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{p.company || '—'}</div>
                          <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>{p.address || '—'}</div>
                        </td>
                        <td>
                          <div>{p.primaryPhone || '—'}</div>
                          {p.wasPhoneSplit && (
                            <span
                              className="erp-badge"
                              style={{
                                background: 'rgba(16, 185, 129, 0.12)',
                                color: '#10b981',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                fontSize: 10,
                                padding: '1px 5px',
                                marginTop: 2,
                              }}
                            >
                              ⚡ Auto-Split
                            </span>
                          )}
                        </td>
                        <td>
                          {p.whatsappNumber && p.whatsappNumber !== '—' ? (
                            <span style={{ color: '#10b981', fontWeight: 500 }}>
                              {p.whatsappNumber}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--erp-dim)' }}>—</span>
                          )}
                        </td>
                        <td>
                          <span style={{ color: 'var(--erp-text)' }}>{p.email || '—'}</span>
                        </td>
                        <td>
                          <span style={{ color: 'var(--erp-dim)' }}>
                            {p.website ? p.website.replace(/^https?:\/\/(www\.)?/, '') : '—'}
                          </span>
                        </td>
                        <td>
                          <span
                            className="erp-badge"
                            style={{
                              background: 'rgba(139, 92, 246, 0.12)',
                              color: '#8b5cf6',
                              border: '1px solid rgba(139, 92, 246, 0.3)',
                              fontSize: 10,
                              fontWeight: 600,
                            }}
                          >
                            Bulk Upload
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dry Run Deep Validation Result */}
            {dryResult && (
              <div className="erp-grid-2">
                <div className="erp-card" style={{ padding: 12 }}>
                  <strong style={{ color: '#10b981' }}>Valid Rows ({dryResult.summary.validCount})</strong>
                  <div style={{ maxHeight: 150, overflow: 'auto', fontSize: 12, marginTop: 8 }}>
                    {dryResult.validPreview.map((v) => (
                      <div key={v.rowNumber} style={{ padding: '4px 0', borderBottom: '1px solid var(--erp-border)' }}>
                        Row {v.rowNumber}: <strong>{v.record.name}</strong> ({v.record.primaryPhone || v.record.email || '—'})
                      </div>
                    ))}
                  </div>
                </div>
                <div className="erp-card" style={{ padding: 12 }}>
                  <strong style={{ color: '#ef4444' }}>Invalid ({dryResult.summary.invalidCount}) &amp; Duplicates ({dryResult.summary.duplicateCount})</strong>
                  <div style={{ maxHeight: 150, overflow: 'auto', fontSize: 12, marginTop: 8 }}>
                    {[...dryResult.invalidPreview, ...dryResult.duplicatePreview].map((bad, idx) => (
                      <div key={idx} style={{ padding: '4px 0', borderBottom: '1px solid var(--erp-border)' }}>
                        Row {bad.rowNumber}: <span style={{ color: '#ef4444' }}>{bad.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Import Done Screen */}
        {importDone && (
          <div className="erp-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <CheckCircle2 size={24} color="#10b981" />
              <h4 style={{ margin: 0, color: '#10b981', fontSize: 16 }}>Bulk Upload Complete!</h4>
            </div>
            <div className="erp-kpi-grid">
              <div className="erp-kpi">
                <span className="erp-kpi__val">{importDone.summary.totalRows}</span>
                <span className="erp-kpi__label">Total Rows</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#10b981' }}>
                <span className="erp-kpi__val">{importDone.summary.importedCount}</span>
                <span className="erp-kpi__label">Successfully Uploaded</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#f59e0b' }}>
                <span className="erp-kpi__val">{importDone.summary.duplicateCount}</span>
                <span className="erp-kpi__label">Duplicate Records</span>
              </div>
              <div className="erp-kpi" style={{ '--kpi-color': '#ef4444' }}>
                <span className="erp-kpi__val">{importDone.summary.invalidCount + importDone.summary.failedCount}</span>
                <span className="erp-kpi__label">Invalid / Failed</span>
              </div>
            </div>
            {importDone.summary.invalidCount + importDone.summary.duplicateCount + importDone.summary.failedCount > 0 && (
              <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary erp-btn--sm"
                  onClick={() => api.download(`/data-bank/import/${importDone.batchId}/errors?format=csv`, 'import-errors.csv').catch((e) => toast(e.message, 'error'))}
                >
                  <Download size={14} /> Download Error Report (CSV)
                </button>
                <button
                  type="button"
                  className="erp-btn erp-btn--secondary erp-btn--sm"
                  onClick={() => api.download(`/data-bank/import/${importDone.batchId}/errors?format=xlsx`, 'import-errors.xlsx').catch((e) => toast(e.message, 'error'))}
                >
                  <Download size={14} /> Download Error Report (XLSX)
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete / Move to Trash Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={`Move Company to Trash — ${deleteTarget?.dataCode || ''}`}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="erp-btn erp-btn--secondary"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="erp-btn erp-btn--danger"
              onClick={confirmDeleteCompany}
              disabled={deleting}
            >
              {deleting ? 'Moving…' : 'Move to Trash'}
            </button>
          </>
        }
      >
        {deleteTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                fontSize: 13,
              }}
            >
              <p style={{ margin: '0 0 6px', fontWeight: 600, color: '#ef4444' }}>
                Are you sure you want to delete this company record?
              </p>
              <div>
                <strong>{deleteTarget.name}</strong> ({deleteTarget.dataCode})
              </div>
              <div style={{ fontSize: 12, color: 'var(--erp-dim)', marginTop: 4 }}>
                Phone: {deleteTarget.primaryPhone || '—'} · Email: {deleteTarget.email || '—'}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--erp-dim)', marginTop: 8 }}>
                This record will be moved to <strong>Trash</strong>. You can restore it or permanently delete it later from the Trash &amp; Removed Log in the sidebar.
              </div>
            </div>

            <div className="erp-field">
              <label>Reason for Deletion (Why) *</label>
              <input
                className="erp-input"
                placeholder="e.g. Duplicate data, Invalid contact, Client request"
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Duplicate Review Queue */}
      <Modal open={dupsOpen} onClose={() => setDupsOpen(false)} title="Duplicate Review Queue" size="lg">
        {dupsList.length === 0 ? (
          <EmptyState title="No pending duplicates" subtitle="Duplicate candidates detected during Excel/CSV imports appear here for manual review." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {dupsList.map((item, idx) => (
              <div key={idx} className="erp-card" style={{ padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <strong>Row #{item.rowNumber} ({item.fileName}): {item.record?.name}</strong>
                    <div style={{ fontSize: 12.5, color: 'var(--erp-dim)' }}>
                      Phone: {item.record?.primaryPhone || '—'} · Email: {item.record?.email || '—'}
                    </div>
                    <div style={{ fontSize: 12, color: '#f59e0b', marginTop: 4 }}>Signals: {(item.signals || []).join(' | ')}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button className="erp-btn erp-btn--primary erp-btn--sm" onClick={() => resolveDup(item, 'KEEP_BOTH')}>Keep Both</button>
                    {item.existingMatch && (
                      <button className="erp-btn erp-btn--success erp-btn--sm" onClick={() => resolveDup(item, 'MERGE')}>Merge</button>
                    )}
                    <button className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => resolveDup(item, 'SKIP')}>Skip</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Company Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`${detail?.dataCode || ''} — ${detail?.name || ''}`} size="lg">
        {detail && (
          <>
            <div className="erp-grid-2">
              <div className="erp-card" style={{ padding: 14, fontSize: 13, display: 'grid', gap: 5 }}>
                <div><strong>Contact:</strong> {detail.contactPerson || '—'} ({detail.designation || '—'})</div>
                <div><strong>Phone:</strong> {detail.primaryPhone || '—'} {detail.secondaryPhone ? `/ ${detail.secondaryPhone}` : ''}</div>
                <div><strong>WhatsApp:</strong> {detail.whatsappNumber || '—'}</div>
                <div><strong>Email:</strong> {detail.email || '—'}</div>
                <div><strong>Website:</strong> {detail.website || '—'}</div>
              </div>
              <div className="erp-card" style={{ padding: 14, fontSize: 13, display: 'grid', gap: 5 }}>
                <div><strong>Industry:</strong> {getOptionLabel('industry', detail.industry)}</div>
                <div><strong>Source:</strong> {getOptionLabel('data_source', detail.dataSource)}</div>
                <div><strong>Location:</strong> {[detail.address, detail.city, detail.state, detail.country].filter(Boolean).join(', ') || '—'}</div>
                <div><strong>Status:</strong> <StatusBadge status={detail.currentStatus} /></div>
                {detail.linkedClient && <div><strong>Linked Client:</strong> <StatusBadge status={detail.linkedClient.category} label={`${detail.linkedClient.clientCode} (${detail.linkedClient.category})`} /></div>}
              </div>
            </div>
            <div className="erp-card" style={{ padding: 14 }}>
              <h4 style={{ margin: '0 0 8px' }}>Assignment History ({detail.assignmentHistory?.length || 0})</h4>
              {(detail.assignmentHistory || []).length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--erp-dim)' }}>Not assigned to any token yet.</div>
              ) : (
                detail.assignmentHistory.map((h) => (
                  <div key={h._id} style={{ fontSize: 12.5, padding: '6px 0', borderBottom: '1px solid var(--erp-border)' }}>
                    <strong>{h.tokenId?.tokenNo}</strong> ({h.role}) → {h.assignmentId?.employeeId?.fullName || 'Employee'} · <StatusBadge status={h.workStatus} /> · {fmtDateTime(h.createdAt)}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
