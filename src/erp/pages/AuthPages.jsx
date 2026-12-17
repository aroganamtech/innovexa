import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { useErp } from '../context/ErpContext.jsx';
import { api } from '../api.js';
import LiquidAuthShell from '../components/LiquidAuthShell.jsx';

export function roleHome(role) {
  if (role === 'SUPER_ADMIN') return '/erp/super-admin/dashboard';
  if (role === 'TELECALLING') return '/erp/telecalling/dashboard';
  if (role === 'MARKETING') return '/erp/marketing/dashboard';
  return '/erp/login';
}

export function LoginPage() {
  const { user, login, toast } = useErp();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const shouldAutoJump = (() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem('databank.erp.autojump') === '1';
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    document.title = 'Login — DATA BANK ERP';
    if (user && shouldAutoJump) {
      try {
        window.sessionStorage.removeItem('databank.erp.autojump');
      } catch {
        /* ignore */
      }
    }
  }, [user, shouldAutoJump]);

  if (user && shouldAutoJump) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await login(username.trim(), password, rememberMe);
      toast(`Welcome back, ${data.employee?.fullName || data.user.username}!`, 'success');
      if (data.user.mustChangePassword) {
        navigate('/erp/change-password', { replace: true });
      } else {
        navigate(roleHome(data.user.role), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <LiquidAuthShell>
      <div className="erp-auth__brand erp-auth__brand--logo-only">
        <img src="/databank-logo.png" alt="DATA BANK logo" />
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <div className="erp-field">
          <label htmlFor="erp-user">Username</label>
          <input
            id="erp-user"
            className="erp-input"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />
        </div>

        <div className="erp-field">
          <label htmlFor="erp-pass">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="erp-pass"
              type={showPw ? 'text' : 'password'}
              className="erp-input"
              style={{ paddingRight: 42 }}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 0,
                color: '#64748b',
                cursor: 'pointer',
              }}
            >
              {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', color: '#334155' }}>
          <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
          Keep me signed in (14 days)
        </label>

        {error && (
          <div style={{ padding: '10px 12px', borderRadius: 11, background: 'rgba(239,68,68,.09)', border: '1px solid rgba(239,68,68,.35)', color: '#b91c1c', fontSize: 13 }}>
            {error}
          </div>
        )}

        <button type="submit" className="erp-btn erp-btn--primary" disabled={busy} style={{ marginTop: 4 }}>
          <LogIn size={16} />
          {busy ? 'Signing in…' : 'Sign In to DATA BANK'}
        </button>
      </form>

      <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid rgba(148,163,184,.25)', fontSize: 12, color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={14} color="#7c3aed" /> Super Admin · Telecalling · Marketing
        </span>
        <a href="/" style={{ color: '#2563eb', fontWeight: 600 }}>← Innovexa Site</a>
      </div>
    </LiquidAuthShell>
  );
}

export function ChangePasswordPage() {
  const { user, refreshAuth, skipPasswordChange, toast, logout } = useErp();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Login — DATA BANK ERP';
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) return setError('New password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setError('New password and confirmation do not match.');
    setBusy(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      await refreshAuth();
      toast('Password updated successfully.', 'success');
      navigate(roleHome(user?.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Could not update password');
    } finally {
      setBusy(false);
    }
  };

  const handleDoItLater = () => {
    skipPasswordChange();
    toast('You can change your password anytime from Settings / Profile.', 'info');
    navigate(roleHome(user?.role), { replace: true });
  };

  return (
    <LiquidAuthShell>
      <div className="erp-auth__brand">
        <img src="/databank-logo.png" alt="DATA BANK logo" />
        <div>
          <h1>Change Password</h1>
          <p>{user?.mustChangePassword ? 'Update your password now or do it later' : 'Update your account password'}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="erp-field">
          <label>Current Password</label>
          <input type={show ? 'text' : 'password'} className="erp-input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </div>
        <div className="erp-field">
          <label>New Password (min 6 characters)</label>
          <input type={show ? 'text' : 'password'} className="erp-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        </div>
        <div className="erp-field">
          <label>Confirm New Password</label>
          <input type={show ? 'text' : 'password'} className="erp-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Show passwords
        </label>
        {error && (
          <div style={{ padding: '10px 12px', borderRadius: 11, background: 'rgba(239,68,68,.09)', border: '1px solid rgba(239,68,68,.35)', color: '#b91c1c', fontSize: 13 }}>
            {error}
          </div>
        )}
        <button type="submit" className="erp-btn erp-btn--primary" disabled={busy}>
          <Lock size={15} /> {busy ? 'Updating…' : 'Save New Password'}
        </button>
        <button
          type="button"
          className="erp-btn erp-btn--secondary"
          style={{ background: '#f8fafc', borderColor: '#cbd5e1', color: '#1e293b', borderRadius: 13 }}
          onClick={handleDoItLater}
        >
          Do it later — Continue to Dashboard
        </button>
        <button type="button" className="erp-btn erp-btn--ghost" style={{ color: '#64748b' }} onClick={async () => { await logout(); navigate('/erp/login'); }}>
          Sign out
        </button>
      </form>
    </LiquidAuthShell>
  );
}
