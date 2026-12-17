import { X, Inbox } from 'lucide-react';

export function Modal({ open, onClose, title, size = '', footer = null, children }) {
  if (!open) return null;
  return (
    <div className="erp-modal-bg" onClick={onClose}>
      <div className={`erp-modal ${size ? `erp-modal--${size}` : ''}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="erp-modal__head">
          <h3>{title}</h3>
          <button type="button" className="erp-btn erp-btn--icon" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>
        <div className="erp-modal__body">{children}</div>
        {footer && <div className="erp-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

export function StatCard({ label, value, color = '#2563eb', onClick }) {
  return (
    <div className="erp-kpi" style={{ '--kpi-color': color }} onClick={onClick} role={onClick ? 'button' : undefined}>
      <span className="erp-kpi__val">{value ?? 0}</span>
      <span className="erp-kpi__label">{label}</span>
    </div>
  );
}

const BADGE_MAP = {
  ACTIVE: 'green',
  COMPLETED: 'green',
  CONVERTED: 'green',
  CONVERTED_TO_DATABANK: 'green',
  CONFIRM: 'green',
  CONFIRMED: 'purple',
  CONNECTED: 'green',
  INTERESTED: 'green',
  IN_PROGRESS: 'amber',
  FOLLOWING: 'purple',
  DUE_TODAY: 'amber',
  RESCHEDULE: 'amber',
  RESCHEDULED: 'amber',
  RETRY_LATER: 'amber',
  NO_ANSWER: 'amber',
  BUSY: 'amber',
  SWITCHED_OFF: 'gray',
  INVALID_NUMBER: 'red',
  PENDING: 'amber',
  SCHEDULED: '',
  ASSIGNED: '',
  NEW: '',
  OVERDUE: 'red',
  NOT_REQUIRED: 'red',
  NOT_INTERESTED: 'red',
  INACTIVE: 'red',
  CANCELLED: 'gray',
  CLOSED: 'gray',
  REJECTED: 'red',
  REFERENCES: 'purple',
  REASSIGNED: 'purple',
  TELECALLING: '',
  MARKETING: 'purple',
  SUPER_ADMIN: 'purple',
  HIGH: 'amber',
  URGENT: 'red',
  LOW: 'gray',
};

export function StatusBadge({ status, label }) {
  const tone = BADGE_MAP[status] || '';
  const text = label || String(status || '—').replace(/_/g, ' ');
  return <span className={`erp-badge ${tone ? `erp-badge--${tone}` : ''}`}>{text}</span>;
}

export function ProgressBar({ value = 0, label = '' }) {
  const pct = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 110 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--erp-dim)' }}>
        <span>{label}</span>
        <strong>{pct}%</strong>
      </div>
      <div className="erp-progress">
        <div className="erp-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.total <= meta.pageSize) return null;
  const totalPages = Math.ceil(meta.total / meta.pageSize);
  return (
    <div className="erp-toolbar" style={{ marginTop: 12 }}>
      <span style={{ fontSize: 12.5, color: 'var(--erp-dim)' }}>
        Showing {(meta.page - 1) * meta.pageSize + 1}–{Math.min(meta.page * meta.pageSize, meta.total)} of {meta.total}
      </span>
      <div className="erp-filters">
        <button className="erp-btn erp-btn--secondary erp-btn--sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
          Previous
        </button>
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>
          Page {meta.page} / {totalPages}
        </span>
        <button className="erp-btn erp-btn--secondary erp-btn--sm" disabled={meta.page >= totalPages} onClick={() => onPage(meta.page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

export function EmptyState({ title = 'No records found', subtitle = 'Records will appear here once created.' }) {
  return (
    <div className="erp-empty">
      <Inbox size={32} />
      <strong style={{ color: 'var(--erp-text)', fontSize: 14 }}>{title}</strong>
      <span style={{ fontSize: 12.5 }}>{subtitle}</span>
    </div>
  );
}

export function SkeletonRows({ rows = 5 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="erp-skeleton" style={{ height: 34 }} />
      ))}
    </div>
  );
}

export function VerticalBarChart({ data = [], labelKey = 'date', valueKey = 'count' }) {
  if (!data.length) return <EmptyState title="No chart data yet" subtitle="Data will populate automatically from live records." />;
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1);
  return (
    <div className="erp-vbars">
      {data.map((d, idx) => {
        const val = Number(d[valueKey]) || 0;
        const h = Math.max(6, Math.round((val / max) * 130));
        return (
          <div key={idx} className="erp-vbar" title={`${d[labelKey]}: ${val}`}>
            <span className="erp-vbar__num">{val}</span>
            <div className="erp-vbar__col" style={{ height: `${h}px` }} />
            <span className="erp-vbar__lbl">{String(d[labelKey]).slice(-5)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function HorizontalBarList({ data = [], labelKey = 'name', valueKey = 'count', maxVal = null }) {
  if (!data.length) return <EmptyState title="No data available" subtitle="Live breakdown appears here as activity is recorded." />;
  const max = maxVal || Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1);
  return (
    <div className="erp-bar-list">
      {data.map((d, idx) => {
        const val = Number(d[valueKey]) || 0;
        const pct = Math.min(100, Math.round((val / max) * 100));
        return (
          <div key={idx} className="erp-bar-row">
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }} title={d[labelKey]}>
              {String(d[labelKey]).replace(/_/g, ' ')}
            </span>
            <div className="erp-progress">
              <div className="erp-progress__fill" style={{ width: `${pct}%` }} />
            </div>
            <strong style={{ textAlign: 'right' }}>{val}</strong>
          </div>
        );
      })}
    </div>
  );
}

export function fmtDate(d) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '—';
  }
}

export function fmtDateTime(d) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
}
