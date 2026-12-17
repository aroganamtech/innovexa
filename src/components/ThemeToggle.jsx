import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

const KEY = 'innovexa.theme';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const initial = () => read() || (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => (typeof document !== 'undefined' && document.documentElement.dataset.theme) || 'dark');
  useEffect(() => { setTheme(initial()); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const next = theme === 'light' ? 'dark' : 'light';
  const flip = () => { setTheme(next); try { localStorage.setItem(KEY, next); } catch { /* ignore */ } };
  return (
    <button type="button" className="theme-toggle" onClick={flip} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
