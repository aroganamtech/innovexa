import { useEffect, useState } from 'react';
import useInView from '../hooks/useInView.js';
import prefersReducedMotion from '../hooks/useReducedMotion.js';

export default function Counter({ to, suffix = '', label }) {
  const [ref, seen] = useInView();
  const [n, setN] = useState(typeof window === 'undefined' ? to : 0);
  useEffect(() => {
    if (!seen) return;
    if (prefersReducedMotion()) { setN(to); return; }
    const start = performance.now(), dur = 1600;
    let raf;
    const tick = (t) => { const p = Math.min(1, (t - start) / dur); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to]);
  return (
    <div ref={ref} className="card stat">
      <div className="stat__num grad-text">{n}{suffix}</div>
      <div className="stat__label">{label}</div>
    </div>
  );
}
