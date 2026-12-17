import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import {
  HorizontalBarList,
  ProgressBar,
  SkeletonRows,
  StatCard,
  StatusBadge,
  VerticalBarChart,
  fmtDateTime,
} from '../components/UiPrimitives.jsx';

const RANGE_OPTIONS = [
  ['all', 'All Time'],
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['7d', 'Last 7 Days'],
  ['30d', 'Last 30 Days'],
  ['month', 'This Month'],
  ['custom', 'Custom'],
];

export default function SuperAdminDashboard() {
  const { toast } = useErp();
  const navigate = useNavigate();
  const [range, setRange] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [role, setRole] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (range !== 'all' && range !== 'custom') qs.set('range', range);
      if (range === 'custom') {
        if (startDate) qs.set('startDate', startDate);
        if (endDate) qs.set('endDate', endDate);
      }
      if (role) qs.set('role', role);
      if (employeeId) qs.set('employeeId', employeeId);

      const [dashRes, empRes] = await Promise.all([
        api.get(`/dashboard/super-admin?${qs.toString()}`),
        employees.length ? Promise.resolve(null) : api.get('/employees?pageSize=100'),
      ]);
      setData(dashRes.data);
      if (empRes) setEmployees(empRes.data || []);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [range, role, employeeId]);

  const c = data?.cards || {};
  const kpis = [
    { label: 'Total Employees', val: c.totalEmployees, color: '#2563eb', to: '/erp/super-admin/employees' },
    { label: 'Active Employees', val: c.activeEmployees, color: '#10b981', to: '/erp/super-admin/employees' },
    { label: 'Telecalling Employees', val: c.telecallingEmployees, color: '#0ea5e9', to: '/erp/super-admin/employees' },
    { label: 'Marketing Employees', val: c.marketingEmployees, color: '#8b5cf6', to: '/erp/super-admin/employees' },
    { label: 'Total Data Bank Records', val: c.totalDataBankRecords, color: '#7c3aed', to: '/erp/super-admin/databank' },
    { label: 'Total Tokens Generated', val: c.totalTokensGenerated, color: '#f59e0b', to: '/erp/super-admin/tokens' },
    { label: 'Assigned Tokens', val: c.assignedTokens, color: '#2563eb', to: '/erp/super-admin/tokens' },
    { label: 'Pending Tokens', val: c.pendingTokens, color: '#ef4444', to: '/erp/super-admin/tokens' },
    { label: 'In-Progress Tokens', val: c.inProgressTokens, color: '#f97316', to: '/erp/super-admin/tokens' },
    { label: 'Completed Tokens', val: c.completedTokens, color: '#10b981', to: '/erp/super-admin/tokens' },
    { label: 'Interested Clients', val: c.interestedClients, color: '#16a34a', to: '/erp/super-admin/clients' },
    { label: 'Follow-up Clients', val: c.followUpClients, color: '#06b6d4', to: '/erp/super-admin/clients' },
    { label: 'Confirmed Clients', val: c.confirmedClients, color: '#6366f1', to: '/erp/super-admin/clients' },
    { label: 'Total References', val: c.totalReferences, color: '#a855f7', to: '/erp/super-admin/references' },
    { label: 'Total Calls Completed', val: c.totalCallsCompleted, color: '#0d9488', to: '/erp/super-admin/reports' },
    { label: 'Total Marketing Activities', val: c.totalMarketingActivities, color: '#ec4899', to: '/erp/super-admin/reports' },
  ];

  return (
    <>
      <div className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-filters">
            <select
              className="erp-select"
              style={{ width: 165 }}
              aria-label="Date range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
            >
              {RANGE_OPTIONS.map(([val, lbl]) => (
                <option key={val} value={val}>
                  {lbl}
                </option>
              ))}
            </select>
            {range === 'custom' && (
              <>
                <input type="date" className="erp-input" style={{ width: 'auto' }} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                <input type="date" className="erp-input" style={{ width: 'auto' }} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                <button type="button" className="erp-btn erp-btn--primary erp-btn--sm" onClick={load}>Apply</button>
              </>
            )}
            <select className="erp-select" style={{ width: 150 }} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">All Roles</option>
              <option value="TELECALLING">Telecalling</option>
              <option value="MARKETING">Marketing</option>
            </select>
            <select className="erp-select" style={{ width: 180 }} value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              <option value="">All Employees</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
              ))}
            </select>
          </div>
          <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* 16 Live Database KPI Cards */}
      {loading && !data ? (
        <SkeletonRows rows={4} />
      ) : (
        <div className="erp-kpi-grid">
          {kpis.map((k) => (
            <StatCard key={k.label} label={k.label} value={k.val} color={k.color} onClick={() => navigate(k.to)} />
          ))}
        </div>
      )}

      {/* Charts Grid */}
      <div className="erp-grid-2">
        <div className="erp-card">
          <div className="erp-card__head">
            <h2 className="erp-card__title">Daily Data Collection</h2>
            <span style={{ fontSize: 12, color: 'var(--erp-dim)' }}>Live company records added</span>
          </div>
          <VerticalBarChart data={data?.charts?.dailyCollection || []} labelKey="date" valueKey="count" />
        </div>

        <div className="erp-card">
          <div className="erp-card__head">
            <h2 className="erp-card__title">Employee Performance & Token Progress</h2>
          </div>
          {(data?.charts?.employeePerformance || []).length === 0 ? (
            <div className="erp-empty" style={{ padding: 24 }}>No active token assignments yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data.charts.employeePerformance.map((ep) => (
                <div key={ep.employeeId} style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 12, alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{ep.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--erp-dim)' }}>{ep.role} · {ep.tokens} token(s)</div>
                  </div>
                  <ProgressBar value={ep.progress} label={`${ep.completed} / ${ep.assigned} completed`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="erp-grid-3">
        <div className="erp-card">
          <div className="erp-card__head"><h2 className="erp-card__title">Telecalling Outcomes</h2></div>
          <HorizontalBarList data={data?.charts?.telecallingResults || []} labelKey="outcome" valueKey="count" />
        </div>
        <div className="erp-card">
          <div className="erp-card__head"><h2 className="erp-card__title">Marketing Pipeline</h2></div>
          <HorizontalBarList data={data?.charts?.marketingResults || []} labelKey="status" valueKey="count" />
        </div>
        <div className="erp-card">
          <div className="erp-card__head"><h2 className="erp-card__title">Client Conversion Stages</h2></div>
          <HorizontalBarList data={data?.charts?.clientConversion || []} labelKey="stage" valueKey="count" />
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="erp-card">
        <div className="erp-card__head">
          <h2 className="erp-card__title">Recent System Activity</h2>
          <button type="button" className="erp-btn erp-btn--secondary erp-btn--sm" onClick={() => navigate('/erp/super-admin/activity-logs')}>
            View Full Audit Trail
          </button>
        </div>
        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Module</th>
                <th>Action</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentActivity || []).length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--erp-dim)' }}>No recent activity recorded.</td></tr>
              ) : (
                data.recentActivity.map((log) => (
                  <tr key={log._id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDateTime(log.createdAt)}</td>
                    <td><strong>{log.username}</strong> <span style={{ fontSize: 11, color: 'var(--erp-dim)' }}>({log.userRole})</span></td>
                    <td><StatusBadge status={log.module?.toUpperCase()} label={log.module} /></td>
                    <td><StatusBadge status={log.action} /></td>
                    <td>{log.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
