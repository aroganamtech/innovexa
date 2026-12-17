import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  FileX2,
  RotateCcw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  Modal,
  Pagination,
  SkeletonRows,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

export default function RemovedLogPage() {
  const { toast } = useErp();
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [restoreModal, setRestoreModal] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(p), pageSize: '20' });
      if (search) qs.set('search', search);
      if (actionFilter) qs.set('action', actionFilter);
      const res = await api.get(`/removed-logs?${qs.toString()}`);
      setLogs(res.data || []);
      setMeta(res.meta);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page, actionFilter]);

  const handleRetrieveFromLog = async () => {
    if (!restoreModal) return;
    setBusy(true);
    try {
      await api.post(`/trash/${restoreModal.recordType}/${restoreModal.recordId}/restore`);
      toast(`Successfully retrieved ${restoreModal.recordCode} back to active!`, 'success');
      setRestoreModal(null);
      load(page);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const renderActionBadge = (action) => {
    if (action === 'SOFT_DELETE') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 9px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            background: 'rgba(245, 158, 11, 0.12)',
            color: '#d97706',
            border: '1px solid rgba(245, 158, 11, 0.3)',
          }}
        >
          <Trash2 size={12} /> Moved to Trash
        </span>
      );
    }
    if (action === 'RESTORE') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 9px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            background: 'rgba(37, 99, 235, 0.12)',
            color: '#2563eb',
            border: '1px solid rgba(37, 99, 235, 0.3)',
          }}
        >
          <RotateCcw size={12} /> Restored
        </span>
      );
    }
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 9px',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 600,
          background: 'rgba(239, 68, 68, 0.12)',
          color: '#dc2626',
          border: '1px solid rgba(239, 68, 68, 0.3)',
        }}
      >
        <XCircle size={12} /> Permanently Deleted
      </span>
    );
  };

  const renderRetrievalStatus = (log) => {
    if (log.isPermanent || log.action === 'PERMANENT_DELETE') {
      return (
        <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <XCircle size={12} /> Permanent (Cannot Retrieve)
        </span>
      );
    }
    if (log.action === 'RESTORE') {
      return (
        <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <CheckCircle2 size={12} /> Active (Already Restored)
        </span>
      );
    }
    if (log.currentlyInTrash) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#059669', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={12} /> Temporary (In Trash)
          </span>
          <button
            className="erp-btn erp-btn--sm"
            onClick={() => setRestoreModal(log)}
            title="Retrieve back to active list"
            style={{
              padding: '2px 8px',
              fontSize: 11,
              background: 'rgba(16, 185, 129, 0.12)',
              color: '#059669',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <RotateCcw size={11} /> Retrieve Now
          </button>
        </div>
      );
    }
    return (
      <span style={{ fontSize: 12, color: 'var(--erp-dim)' }}>
        Processed
      </span>
    );
  };

  return (
    <>
      <div className="erp-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileX2 size={20} color="#7c3aed" />
              Removed Log &amp; Audit Trail
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--erp-dim)' }}>
              Detailed historical audit of when data was deleted, <strong>why (reason)</strong>, and whether it was <strong>temporary (retrievable)</strong> or <strong>permanent</strong>.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <input
                className="erp-input"
                style={{ width: 230, paddingLeft: 34 }}
                placeholder="Search code, title, why…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1)}
              />
              <Search size={15} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--erp-dim)' }} />
            </div>
            <select
              className="erp-select"
              style={{ width: 180 }}
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <option value="">All Actions</option>
              <option value="SOFT_DELETE">Moved to Trash</option>
              <option value="RESTORE">Restored to Active</option>
              <option value="PERMANENT_DELETE">Permanently Deleted</option>
            </select>
            <button className="erp-btn erp-btn--secondary" onClick={() => load(1)}>Filter</button>
          </div>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : logs.length === 0 ? (
          <EmptyState
            title="No Removed Log Entries"
            subtitle="When employees or records are deleted or restored, detailed logs will be recorded here with why and when."
          />
        ) : (
          <>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Item ID &amp; Type</th>
                    <th>Detail (Name &amp; Title)</th>
                    <th>Action Taken</th>
                    <th>Why (Reason)</th>
                    <th>When (Timestamp)</th>
                    <th>By Whom</th>
                    <th>Retrievability Status</th>
                    <th style={{ textAlign: 'right' }}>Snapshot</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <strong>{log.recordCode || '—'}</strong>
                        <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>{log.recordType}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{log.recordTitle}</div>
                      </td>
                      <td>{renderActionBadge(log.action)}</td>
                      <td>
                        <div style={{ fontSize: 13, color: 'var(--erp-text)', maxWidth: 280, lineHeight: 1.4 }}>
                          {log.reason || '—'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>{fmtDateTime(log.createdAt)}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 12.5, color: 'var(--erp-dim)' }}>{log.deletedByName || 'Super Admin'}</div>
                      </td>
                      <td>{renderRetrievalStatus(log)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="erp-btn erp-btn--secondary erp-btn--sm"
                          onClick={() => setDetailModal(log)}
                          title="View complete record snapshot"
                        >
                          <Eye size={13} /> View Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta && <Pagination meta={meta} onPage={setPage} />}
          </>
        )}
      </div>

      {/* Snapshot Detail Modal */}
      <Modal
        open={!!detailModal}
        onClose={() => setDetailModal(null)}
        title={`Removed Log Detail — ${detailModal?.recordCode || ''}`}
        size="md"
        footer={<button className="erp-btn erp-btn--secondary" onClick={() => setDetailModal(null)}>Close</button>}
      >
        {detailModal && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, background: 'var(--erp-surface-2)', padding: 14, borderRadius: 10 }}>
              <div><strong>Item Code:</strong> {detailModal.recordCode}</div>
              <div><strong>Category:</strong> {detailModal.recordType}</div>
              <div><strong>Action:</strong> {detailModal.action}</div>
              <div><strong>Performed By:</strong> {detailModal.deletedByName}</div>
              <div style={{ gridColumn: '1 / -1' }}><strong>When:</strong> {fmtDateTime(detailModal.createdAt)}</div>
              <div style={{ gridColumn: '1 / -1' }}><strong>Why (Reason):</strong> {detailModal.reason || '—'}</div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Status:</strong> {detailModal.isPermanent ? 'Permanently Deleted (Cannot be retrieved)' : detailModal.currentlyInTrash ? 'Currently in Trash (Can be retrieved)' : 'Restored to Active'}
              </div>
            </div>

            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>Saved Snapshot Data at Time of Removal:</h4>
              <div style={{ background: 'var(--erp-surface-2)', padding: 12, borderRadius: 8, fontSize: 12, maxHeight: 260, overflowY: 'auto' }}>
                {typeof detailModal.snapshot === 'object' && detailModal.snapshot !== null ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      {Object.entries(detailModal.snapshot).map(([k, v]) => (
                        <tr key={k} style={{ borderBottom: '1px solid var(--erp-border)' }}>
                          <td style={{ padding: '4px 8px', fontWeight: 600, color: 'var(--erp-dim)', width: '35%' }}>{k}</td>
                          <td style={{ padding: '4px 8px', color: 'var(--erp-text)', wordBreak: 'break-all' }}>
                            {typeof v === 'object' ? JSON.stringify(v) : String(v ?? '—')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{String(detailModal.snapshot || 'No snapshot available')}</pre>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Retrieve Modal from Log */}
      <Modal
        open={!!restoreModal}
        onClose={() => setRestoreModal(null)}
        title={`Retrieve & Restore — ${restoreModal?.recordCode || ''}`}
        size="sm"
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setRestoreModal(null)} disabled={busy}>
              Cancel
            </button>
            <button className="erp-btn erp-btn--primary" onClick={handleRetrieveFromLog} disabled={busy}>
              <RotateCcw size={14} /> {busy ? 'Restoring…' : 'Confirm Retrieve'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--erp-text)', lineHeight: 1.5 }}>
            Retrieve <strong>{restoreModal?.recordTitle}</strong> (<code>{restoreModal?.recordCode}</code>) back to the active list?
          </p>
          <div style={{ fontSize: 12, color: 'var(--erp-dim)', background: 'var(--erp-surface-2)', padding: '10px 12px', borderRadius: 8 }}>
            This item is currently sitting in Trash and will be reactivated immediately.
          </div>
        </div>
      </Modal>
    </>
  );
}
