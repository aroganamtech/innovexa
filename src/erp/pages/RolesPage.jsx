import { useEffect, useState } from 'react';
import { ShieldCheck, Save } from 'lucide-react';
import { api } from '../api.js';
import { useErp } from '../context/ErpContext.jsx';
import { SkeletonRows, StatusBadge } from '../components/UiPrimitives.jsx';

const ACTIONS = ['view', 'create', 'edit', 'delete', 'assign', 'reassign', 'export', 'import', 'approve'];

export default function RolesPage() {
  const { toast } = useErp();
  const [roles, setRoles] = useState([]);
  const [rolePerms, setRolePerms] = useState([]);
  const [selectedRole, setSelectedRole] = useState('TELECALLING');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([api.get('/roles'), api.get('/permissions')]);
      setRoles(rRes.data || []);
      setRolePerms(pRes.data?.rolePermissions || []);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const modules = [...new Set(rolePerms.map((p) => p.module))].sort();
  const permMap = new Map(rolePerms.filter((p) => p.roleCode === selectedRole).map((p) => [`${p.module}:${p.action}`, p.allowed]));

  const toggle = (mod, act) => {
    if (selectedRole === 'SUPER_ADMIN') return;
    setRolePerms((prev) =>
      prev.map((p) =>
        p.roleCode === selectedRole && p.module === mod && p.action === act ? { ...p, allowed: !p.allowed } : p
      )
    );
  };

  const saveMatrix = async () => {
    const roleObj = roles.find((r) => r.code === selectedRole);
    if (!roleObj || roleObj.code === 'SUPER_ADMIN') return;
    setSaving(true);
    try {
      const updates = rolePerms
        .filter((p) => p.roleCode === selectedRole)
        .map((p) => ({ module: p.module, action: p.action, allowed: p.allowed }));
      await api.patch(`/roles/${roleObj.id}/permissions`, { updates });
      toast(`Permissions saved for ${roleObj.name}.`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="erp-card"><SkeletonRows /></div>;

  return (
    <>
      <div className="erp-grid-3">
        {roles.map((r) => (
          <div
            key={r.code}
            className="erp-card"
            style={{
              cursor: 'pointer',
              borderColor: selectedRole === r.code ? 'var(--erp-primary)' : undefined,
              boxShadow: selectedRole === r.code ? '0 0 0 2px rgba(37,99,235,.22)' : undefined,
            }}
            onClick={() => setSelectedRole(r.code)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 15 }}>{r.name}</strong>
              <StatusBadge status={r.code} />
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--erp-dim)' }}>{r.description}</p>
            <div style={{ fontSize: 12, fontWeight: 600 }}>
              Users: {r.totalUsers} (Active: {r.activeUsers})
            </div>
          </div>
        ))}
      </div>

      <div className="erp-card">
        <div className="erp-card__head">
          <div>
            <h2 className="erp-card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} /> Permission Matrix — {selectedRole.replace('_', ' ')}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--erp-dim)' }}>
              Enforced on every backend REST API endpoint. Three fixed login categories only (no separate Admin role).
            </p>
          </div>
          {selectedRole !== 'SUPER_ADMIN' && (
            <button type="button" className="erp-btn erp-btn--primary" onClick={saveMatrix} disabled={saving}>
              <Save size={15} /> {saving ? 'Saving…' : 'Save Permissions'}
            </button>
          )}
        </div>

        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Module</th>
                {ACTIONS.map((a) => (
                  <th key={a} style={{ textAlign: 'center', textTransform: 'capitalize' }}>{a}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((mod) => (
                <tr key={mod}>
                  <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>{mod.replace(/_/g, ' ')}</td>
                  {ACTIONS.map((act) => {
                    const checked = Boolean(permMap.get(`${mod}:${act}`));
                    return (
                      <td key={act} style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={selectedRole === 'SUPER_ADMIN'}
                          onChange={() => toggle(mod, act)}
                          style={{ width: 16, height: 16, cursor: selectedRole === 'SUPER_ADMIN' ? 'not-allowed' : 'pointer' }}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
