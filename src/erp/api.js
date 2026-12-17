const API_BASE = `${(import.meta.env?.VITE_API_URL || '').replace(/\/+$/, '')}/api`;

const SID_KEY = 'databank.erp.sid';
const CSRF_KEY = 'databank.erp.csrf';
const ACCOUNTS_KEY = 'databank.erp.accounts';

let memorySid = '';
let memoryCsrf = '';

function safeSessionGet(key) {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function safeSessionSet(key, value) {
  if (typeof window === 'undefined') return;
  try {
    if (value) window.sessionStorage.setItem(key, value);
    else window.sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function setSessionToken(token) {
  memorySid = token || '';
  safeSessionSet(SID_KEY, memorySid);
}

export function getSessionToken() {
  if (!memorySid) memorySid = safeSessionGet(SID_KEY);
  return memorySid;
}

export function setCsrfToken(token) {
  memoryCsrf = token || '';
  safeSessionSet(CSRF_KEY, memoryCsrf);
}

export function getCsrfToken() {
  if (!memoryCsrf) memoryCsrf = safeSessionGet(CSRF_KEY);
  return memoryCsrf;
}

export function clearTabSession() {
  setSessionToken('');
  setCsrfToken('');
}

export function getSavedAccounts() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((a) => a && a.userId && a.sessionToken) : [];
  } catch {
    return [];
  }
}

function writeSavedAccounts(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function upsertSavedAccount({ user, employee, sessionToken, csrfToken }) {
  if (!user?.id || !sessionToken) return getSavedAccounts();
  const entry = {
    userId: user.id,
    username: user.username,
    role: user.role,
    fullName: employee?.fullName || user.username,
    employeeCode: employee?.employeeCode || '',
    profileImage: employee?.profileImage || '',
    sessionToken,
    csrfToken: csrfToken || getCsrfToken(),
    updatedAt: Date.now(),
  };
  const next = getSavedAccounts().filter((a) => a.userId !== user.id);
  next.unshift(entry);
  writeSavedAccounts(next);
  return next;
}

export function removeSavedAccount({ userId = '', sessionToken = '' } = {}) {
  const next = getSavedAccounts().filter(
    (a) => !(userId && a.userId === userId) && !(sessionToken && a.sessionToken === sessionToken)
  );
  writeSavedAccounts(next);
  return next;
}

export function activateSavedAccount(account) {
  if (!account?.sessionToken) return false;
  setSessionToken(account.sessionToken);
  setCsrfToken(account.csrfToken || '');
  return true;
}

export function buildAuthHeaders(method = 'GET', hasJsonBody = false) {
  const headers = { 'X-Tab-Session': '1' };
  const sid = getSessionToken();
  if (sid) headers['X-Session-Token'] = sid;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
    const csrf = getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }
  if (hasJsonBody) headers['Content-Type'] = 'application/json';
  return headers;
}

export async function apiRequest(path, { method = 'GET', body = null, isForm = false } = {}) {
  const headers = buildAuthHeaders(method, Boolean(body && !isForm));
  let payload = undefined;
  if (body && !isForm) {
    payload = JSON.stringify(body);
  } else if (body && isForm) {
    payload = body;
  }

  const usedSid = headers['X-Session-Token'] || '';
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: payload,
    credentials: 'include',
  });

  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json().catch(() => ({})) : await res.text();

  if (data?.data?.sessionToken) {
    setSessionToken(data.data.sessionToken);
  }
  if (data?.data?.csrfToken) {
    setCsrfToken(data.data.csrfToken);
  }

  if (!res.ok || (typeof data === 'object' && data.success === false)) {
    const code = data?.error?.code || 'REQUEST_ERROR';
    if (res.status === 401 && usedSid && ['SESSION_INVALID', 'SESSION_EXPIRED', 'ACCOUNT_INACTIVE'].includes(code)) {
      removeSavedAccount({ sessionToken: usedSid });
      if (getSessionToken() === usedSid) {
        clearTabSession();
      }
    }
    const err = new Error(data?.error?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = code;
    err.fields = data?.error?.fields || null;
    throw err;
  }

  return data;
}

function parseFilename(disposition, fallback) {
  if (!disposition) return fallback;
  const utfMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch) {
    try {
      return decodeURIComponent(utfMatch[1]);
    } catch {
      /* ignore */
    }
  }
  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  return plainMatch ? plainMatch[1] : fallback;
}

export async function apiDownload(path, fallbackFilename = 'download') {
  const headers = buildAuthHeaders('GET', false);
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json().catch(() => ({})) : {};
    throw new Error(data?.error?.message || `Download failed (${res.status})`);
  }
  const blob = await res.blob();
  const filename = parseFilename(res.headers.get('content-disposition'), fallbackFilename);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const api = {
  get: (p) => apiRequest(p, { method: 'GET' }),
  post: (p, body) => apiRequest(p, { method: 'POST', body }),
  patch: (p, body) => apiRequest(p, { method: 'PATCH', body }),
  del: (p, body) => apiRequest(p, { method: 'DELETE', body }),
  delete: (p, body) => apiRequest(p, { method: 'DELETE', body }),
  upload: (p, formData, method = 'POST') => apiRequest(p, { method, body: formData, isForm: true }),
  download: (p, fallback) => apiDownload(p, fallback),
  downloadUrl: (p) => `${API_BASE}${p}`,
};
