import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  activateSavedAccount,
  api,
  clearTabSession,
  getCsrfToken,
  getSavedAccounts,
  getSessionToken,
  removeSavedAccount,
  setCsrfToken,
  setSessionToken,
  upsertSavedAccount,
} from '../api.js';

const ErpContext = createContext(null);

export function ErpProvider({ children }) {
  const [auth, setAuth] = useState({
    loading: true,
    user: null,
    employee: null,
    permissions: {},
    unreadNotifications: 0,
  });
  const [accounts, setAccounts] = useState(() => getSavedAccounts());
  const [fields, setFields] = useState({});
  const [fieldsList, setFieldsList] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [skippedPasswordChange, setSkippedPasswordChange] = useState(() => {
    try {
      return sessionStorage.getItem('databank.erp.skipPw') === '1';
    } catch {
      return false;
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('databank.erp.theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('databank.erp.theme', next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const refreshFields = useCallback(async () => {
    try {
      const res = await api.get('/fields');
      const list = res.data || [];
      setFieldsList(list);
      const map = {};
      for (const f of list) map[f.key] = f.options || [];
      setFields(map);
    } catch {
      /* ignore when logged out */
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    // Support launching a specific account in a fresh tab via ?use=<userId>
    if (typeof window !== 'undefined' && !getSessionToken()) {
      const sp = new URLSearchParams(window.location.search);
      const targetUserId = sp.get('use');
      if (targetUserId) {
        const match = getSavedAccounts().find((a) => a.userId === targetUserId);
        if (match) {
          activateSavedAccount(match);
          try {
            window.sessionStorage.setItem('databank.erp.autojump', '1');
          } catch {
            /* ignore */
          }
        }
        sp.delete('use');
        const cleanQs = sp.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${cleanQs ? `?${cleanQs}` : ''}`);
      }
    }

    if (!getSessionToken()) {
      setAuth({ loading: false, user: null, employee: null, permissions: {}, unreadNotifications: 0 });
      setAccounts(getSavedAccounts());
      return null;
    }

    try {
      const res = await api.get('/auth/me');
      const d = res.data;
      setCsrfToken(d.csrfToken);
      const list = upsertSavedAccount({
        user: d.user,
        employee: d.employee,
        sessionToken: getSessionToken(),
        csrfToken: d.csrfToken,
      });
      setAccounts(list);
      await refreshFields();
      setAuth({
        loading: false,
        user: d.user,
        employee: d.employee,
        permissions: d.permissions || {},
        unreadNotifications: d.unreadNotifications || 0,
      });
      return d;
    } catch {
      setAccounts(getSavedAccounts());
      setAuth({ loading: false, user: null, employee: null, permissions: {}, unreadNotifications: 0 });
      return null;
    }
  }, [refreshFields]);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'databank.erp.accounts') {
        setAccounts(getSavedAccounts());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback(
    async (username, password, rememberMe) => {
      const res = await api.post('/auth/login', {
        username,
        password,
        rememberMe,
        tabSession: true,
      });
      const d = res.data;
      if (d.sessionToken) setSessionToken(d.sessionToken);
      setCsrfToken(d.csrfToken);
      const list = upsertSavedAccount({
        user: d.user,
        employee: d.employee,
        sessionToken: d.sessionToken || getSessionToken(),
        csrfToken: d.csrfToken,
      });
      setAccounts(list);
      setSkippedPasswordChange(false);
      try {
        sessionStorage.removeItem('databank.erp.skipPw');
      } catch {
        /* ignore */
      }
      await refreshFields();
      setAuth({
        loading: false,
        user: d.user,
        employee: d.employee,
        permissions: d.permissions || {},
        unreadNotifications: d.unreadNotifications || 0,
      });
      return d;
    },
    [refreshFields]
  );

  const switchAccount = useCallback(
    async (userId) => {
      const target = getSavedAccounts().find((a) => a.userId === userId);
      if (!target) return null;
      activateSavedAccount(target);
      setSkippedPasswordChange(false);
      try {
        sessionStorage.removeItem('databank.erp.skipPw');
      } catch {
        /* ignore */
      }
      const res = await refreshAuth();
      if (!res) {
        toast('Session for that account expired. Please sign in again.', 'warn');
      }
      return res;
    },
    [refreshAuth, toast]
  );

  const openNewLoginTab = useCallback(() => {
    window.open('/erp/login', '_blank', 'noopener');
  }, []);

  const openAccountTab = useCallback((userId) => {
    window.open(`/erp/login?use=${encodeURIComponent(userId)}`, '_blank', 'noopener');
  }, []);

  const skipPasswordChange = useCallback(() => {
    setSkippedPasswordChange(true);
    try {
      sessionStorage.setItem('databank.erp.skipPw', '1');
    } catch {
      /* ignore */
    }
  }, []);

  const logout = useCallback(async () => {
    const currentSid = getSessionToken();
    const currentCsrf = getCsrfToken();
    try {
      if (currentSid) {
        if (currentCsrf) setCsrfToken(currentCsrf);
        await api.post('/auth/logout');
      }
    } catch {
      /* ignore */
    }
    const list = removeSavedAccount({ sessionToken: currentSid });
    setAccounts(list);
    clearTabSession();
    setSkippedPasswordChange(false);
    try {
      sessionStorage.removeItem('databank.erp.skipPw');
    } catch {
      /* ignore */
    }
    setAuth({ loading: false, user: null, employee: null, permissions: {}, unreadNotifications: 0 });
  }, []);

  const hasPerm = useCallback(
    (mod, act) => {
      if (!auth.user) return false;
      if (auth.user.role === 'SUPER_ADMIN') return true;
      return Boolean(auth.permissions?.[mod]?.includes(act));
    },
    [auth]
  );

  const getOptionLabel = useCallback(
    (fieldKey, code) => {
      if (!code) return '—';
      const opts = fields[fieldKey] || [];
      const found = opts.find((o) => o.code === code);
      return found ? found.label : code.replace(/_/g, ' ');
    },
    [fields]
  );

  return (
    <ErpContext.Provider
      value={{
        ...auth,
        accounts,
        fields,
        fieldsList,
        theme,
        toggleTheme,
        toast,
        login,
        logout,
        switchAccount,
        openNewLoginTab,
        openAccountTab,
        skippedPasswordChange,
        skipPasswordChange,
        refreshAuth,
        refreshFields,
        hasPerm,
        getOptionLabel,
        setUnreadNotifications: (n) => setAuth((a) => ({ ...a, unreadNotifications: n })),
      }}
    >
      <div className="erp-root" data-erp-theme={theme}>
        {children}
        <div className="erp-toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`erp-toast erp-toast--${t.type}`}>
              {t.message}
            </div>
          ))}
        </div>
      </div>
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
