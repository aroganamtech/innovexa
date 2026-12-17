// Comments are kept per post in this browser's localStorage so they appear immediately.
// If VITE_COMMENT_ENDPOINT is set, each comment is also POSTed there as JSON.
const KEY = 'innovexa.comments.v1';
export const COMMENT_ENDPOINT = import.meta.env?.VITE_COMMENT_ENDPOINT || '';

function readAll() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
export function getComments(path) { return readAll()[path] || []; }
export function getAllComments() {
  const all = readAll();
  return Object.entries(all).flatMap(([path, list]) => list.map((c) => ({ ...c, path }))).sort((a, b) => b.at - a.at);
}
export function addComment(path, c) {
  const all = readAll();
  all[path] = [...(all[path] || []), c];
  try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
}
export function getSaved() { try { return JSON.parse(localStorage.getItem('innovexa.commenter.v1')) || null; } catch { return null; } }
export function setSaved(v) { try { if (v) localStorage.setItem('innovexa.commenter.v1', JSON.stringify(v)); else localStorage.removeItem('innovexa.commenter.v1'); } catch { /* ignore */ } }
