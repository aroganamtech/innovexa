import { useEffect, useState } from 'react';
import { AlertTriangle, Database, RotateCcw, Search, Trash2, Users } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  EmptyState,
  Modal,
  SkeletonRows,
  StatusBadge,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

export default function TrashPage() {
  const { toast } = useErp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [restoreModal, setRestoreModal] = useState(null);
  const [permDeleteModal, setPermDeleteModal] = useState(null);
  const [permReason, setPermReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/trash');
      setItems(res.data || []);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRestore = async () => {
    if (!restoreModal) return;
    setBusy(true);
    try {
      await api.post(`/trash/${restoreModal.recordType}/${restoreModal.id}/restore`);
      toast(`Successfully restored ${restoreModal.code} (${restoreModal.title}) back to active!`, 'success');
      setRestoreModal(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handlePermanentDelete = async (e) => {
    e.preventDefault();
    if (!permDeleteModal) return;
    setBusy(true);
    try {
      await api.del(`/trash/${permDeleteModal.recordType}/${permDeleteModal.id}/permanent`, {
        reason: permReason.trim() || 'Permanently deleted by Super Admin from Trash',
      });
      toast(`Permanently deleted ${permDeleteModal.code} from MySQL database.`, 'info');
      setPermDeleteModal(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.code?.toLowerCase().includes(q) ||
      item.title?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.mobile?.toLowerCase().includes(q) ||
      item.reason?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div className="erp-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Trash2 size={20} color="#dc2626" />
              Trash &amp; Soft-Deleted Items
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--erp-dim)' }}>
              Items here are temporarily deleted and can be <strong>retrieved</strong> at any time, or <strong>permanently deleted</strong>.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <input
                className="erp-input"
                style={{ width: 250, paddingLeft: 34 }}
                placeholder="Search trash by ID, name, why…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search size={15} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--erp-dim)' }} />
            </div>
            <button className="erp-btn erp-btn--secondary" onClick={load}>Refresh</button>
          </div>
        </div>
      </div>

      <div className="erp-card">
        {loading ? (
          <SkeletonRows />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={items.length === 0 ? 'Trash is Empty' : 'No matching items'}
            subtitle={items.length === 0 ? 'Deleted employees and records will appear here so you can retrieve or permanently delete them.' : 'Try adjusting your search filter.'}
          />
        ) : (
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Name &amp; Role</th>
                  <th>Contact Details</th>
                  <th>Deleted At (When)</th>
                  <th>Reason (Why) &amp; Deleted By</th>
                  <th>Retrievability</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.code}</strong>
                      <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>{item.recordType}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--erp-dim)' }}>
                        <StatusBadge status={item.subTitle} />
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13 }}>{item.email}</div>
                      <div style={{ fontSize: 12, color: 'var(--erp-dim)' }}>{item.mobile}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13 }}>{fmtDateTime(item.deletedAt)}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{item.reason}</div>
                      <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>By: {item.deletedByName}</div>
                    </td>
                    <td>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 11.5,
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'rgba(16, 185, 129, 0.12)',
                          color: '#059669',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                        }}
                      >
                        <RotateCcw size={11} /> Can Retrieve
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          className="erp-btn erp-btn--sm"
                          onClick={() => setRestoreModal(item)}
                          title="Restore back to active list"
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)',
                            color: '#2563eb',
                            border: '1px solid rgba(37, 99, 235, 0.3)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <RotateCcw size={13} /> Retrieve
                        </button>
                        <button
                          className="erp-btn erp-btn--sm"
                          onClick={() => {
                            setPermDeleteModal(item);
                            setPermReason('');
                          }}
                          title="Permanently erase from MySQL"
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#dc2626',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Trash2 size={13} /> Delete Permanently
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Restore Confirmation Modal */}
      <Modal
        open={!!restoreModal}
        onClose={() => setRestoreModal(null)}
        title={`Retrieve & Restore — ${restoreModal?.code || ''}`}
        size="sm"
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setRestoreModal(null)} disabled={busy}>
              Cancel
            </button>
            <button
              className="erp-btn erp-btn--primary"
              onClick={handleRestore}
              disabled={busy}
            >
              <RotateCcw size={14} /> {busy ? 'Restoring…' : 'Confirm Retrieve'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--erp-text)', lineHeight: 1.5 }}>
            Retrieve <strong>{restoreModal?.title}</strong> (<code>{restoreModal?.code}</code>) back to the active list?
          </p>
          <div style={{ fontSize: 12, color: 'var(--erp-dim)', background: 'var(--erp-surface-2)', padding: '10px 12px', borderRadius: 8 }}>
            Their employee account will be reactivated and they will immediately show up again in the <strong>Employees</strong> list and token assignments.
          </div>
        </div>
      </Modal>

      {/* Permanent Delete Modal */}
      <Modal
        open={!!permDeleteModal}
        onClose={() => setPermDeleteModal(null)}
        title={`Permanent Delete — ${permDeleteModal?.code || ''}`}
        size="sm"
        footer={
          <>
            <button className="erp-btn erp-btn--secondary" onClick={() => setPermDeleteModal(null)} disabled={busy}>
              Cancel
            </button>
            <button
              type="submit"
              form="perm-delete-form"
              className="erp-btn"
              disabled={busy}
              style={{ background: '#dc2626', color: '#fff', border: '1px solid #b91c1c' }}
            >
              <Trash2 size={14} /> {busy ? 'Deleting…' : 'Permanent Delete'}
            </button>
          </>
        }
      >
        <form id="perm-delete-form" onSubmit={handlePermanentDelete} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'rgba(239, 68, 68, 0.09)', border: '1px solid rgba(239, 68, 68, 0.28)', padding: '12px 14px', borderRadius: 10 }}>
            <AlertTriangle size={22} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13, color: 'var(--erp-text)', lineHeight: 1.5 }}>
              <strong style={{ color: '#dc2626' }}>Warning: This action is permanent and cannot be undone!</strong>
              <div style={{ marginTop: 4, fontSize: 12, color: 'var(--erp-dim)' }}>
                <strong>{permDeleteModal?.title}</strong> will be permanently purged from the MySQL database. An entry will be permanently recorded in the <strong>Removed Log</strong> for audit purposes.
              </div>
            </div>
          </div>

          <div className="erp-field">
            <label>Why are you permanently deleting? (Reason)</label>
            <input
              className="erp-input"
              placeholder="e.g. Cleared after 30 days retention, duplicate entry permanently removed..."
              value={permReason}
              onChange={(e) => setPermReason(e.target.value)}
              autoFocus
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
