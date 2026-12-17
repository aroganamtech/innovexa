import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, MessageCircle } from 'lucide-react';
import { NAV, SITE } from '../data/content.js';
import ThemeToggle from './ThemeToggle.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(false);
  const [dd, setDd] = useState(false);        // desktop Services dropdown
  const ddRef = useRef(null);
  const btnRef = useRef(null);
  const closeTimer = useRef(null);
  const pinned = useRef(false);            // opened/kept open by click or keyboard
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); setSub(false); setDd(false); pinned.current = false; }, [pathname]);
  // close on outside click / focus leaving / Escape
  useEffect(() => {
    if (!dd) return undefined;
    const onDown = (e) => { if (ddRef.current && !ddRef.current.contains(e.target)) { pinned.current = false; setDd(false); } };
    const onKey = (e) => { if (e.key === 'Escape') { pinned.current = false; setDd(false); btnRef.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [dd]);
  const hoverOpen = (e) => { if (e.pointerType === 'mouse') { clearTimeout(closeTimer.current); setDd(true); } };
  const hoverClose = (e) => { if (e.pointerType === 'mouse' && !pinned.current) { clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setDd(false), 150); } };
  const onMenuKey = (e) => {
    const items = [...ddRef.current.querySelectorAll('[role=menuitem]')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Tab') { pinned.current = false; setDd(false); }
  };
  const onBtnKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); pinned.current = true; setDd(true); setTimeout(() => ddRef.current?.querySelector('[role=menuitem]')?.focus(), 60); }
  };
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return () => { document.body.style.overflow = ''; };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open]);
  const servicesActive = NAV.find((n) => n.children).children.some((c) => c.to === pathname);

  return (
    <header className="header">
      <div className="container header__bar">
        <button type="button" className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link to="/" className="header__logo" aria-label="Innovexa home">
          <img src={SITE.logo} alt="Innovexa logo" width="91" height="32" />
        </Link>
        <nav className="nav" aria-label="Primary">
          {NAV.map((n) =>
            n.children ? (
              <div className={'dropdown' + (dd ? ' is-open' : '')} key={n.label} ref={ddRef} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
                <button ref={btnRef} type="button" className={'nav__btn' + (servicesActive ? ' is-active' : '')} aria-haspopup="menu" aria-expanded={dd} onClick={() => { if (dd && pinned.current) { pinned.current = false; setDd(false); } else { pinned.current = true; setDd(true); } }} onKeyDown={onBtnKey}>
                  {n.label} <ChevronDown size={14} className="nav__chev" />
                </button>
                <div className="dropdown__menu mega" role="menu" onKeyDown={onMenuKey}>
                  <p className="mega__head" aria-hidden>Our Services</p>
                  <div className="mega__grid">
                    {n.children.map((c) => (
                      <Link key={c.to} to={c.to} role="menuitem" tabIndex={dd ? 0 : -1} className={'mega__item' + (c.featured ? ' is-featured' : '')} onClick={() => { pinned.current = false; setDd(false); }}>
                        <img src={c.img} alt="" width="120" height="80" loading="lazy" />
                        <span><b>{c.label}</b><small>{c.desc}</small></span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <NavLink key={n.to} to={n.to} end className={({ isActive }) => 'nav__link' + (isActive ? ' is-active' : '')}>{n.label}</NavLink>
            )
          )}
        </nav>
        <ThemeToggle />
        <a className="btn btn--primary btn--sm header__cta" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={15} /> Chat On WhatsApp
        </a>
      </div>
      {open && createPortal(
        <div className="mobile-backdrop" onClick={() => setOpen(false)}>
          <aside className="mobile" role="dialog" aria-modal="true" aria-label="Navigation menu" onClick={(e) => e.stopPropagation()}>
            <div className="mobile__head">
              <Link to="/" className="header__logo" aria-label="Innovexa home" onClick={() => setOpen(false)}>
                <img src={SITE.logo} alt="Innovexa logo" width="91" height="32" />
              </Link>
              <button type="button" className="mobile__close" onClick={() => setOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <nav className="mobile__nav" aria-label="Mobile navigation">
              {NAV.map((n) =>
                n.children ? (
                  <div key={n.label}>
                    <button type="button" onClick={() => setSub(!sub)} aria-expanded={sub}>
                      {n.label}
                      <ChevronDown size={18} style={{ transform: sub ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
                    </button>
                    {sub && (
                      <div className="sub">
                        {n.children.map((c) => (
                          <Link key={c.to} to={c.to} className={'sub__item' + (pathname === c.to ? ' is-active' : '')} onClick={() => setOpen(false)}>
                            <img src={c.img} alt="" width="48" height="36" />
                            <span><b>{c.label}</b><small>{c.desc}</small></span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link key={n.to} to={n.to} className={pathname === n.to ? 'is-active' : ''} onClick={() => setOpen(false)}>
                    {n.label}
                  </Link>
                )
              )}
            </nav>
            <div className="mobile__foot">
              <a className="btn btn--primary" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                <MessageCircle size={16} /> Chat On WhatsApp
              </a>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
