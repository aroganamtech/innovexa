import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Ticket,
  Database,
  Briefcase,
  CalendarClock,
  Share2,
  Sliders,
  BarChart3,
  Bell,
  ScrollText,
  Settings,
  LogOut,
  PhoneCall,
  Megaphone,
  UserCircle,
  Menu,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  UserCheck,
  ClipboardCheck,
  Trash2,
  FileX2,
  UserPlus,
  ExternalLink,
  Check,
} from 'lucide-react';
import { useErp } from '../context/ErpContext.jsx';
import { roleHome } from '../pages/AuthPages.jsx';

const NAV_BY_ROLE = {
  SUPER_ADMIN: [
    { to: '/erp/super-admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/erp/super-admin/employees', label: 'Employees', icon: Users },
    { to: '/erp/super-admin/roles', label: 'Roles & Permissions', icon: ShieldCheck },
    { to: '/erp/super-admin/tokens', label: 'Token Management', icon: Ticket },
    {
      to: '/erp/super-admin/databank',
      label: 'Data Bank',
      icon: Database,
      subItems: [
        { to: '/erp/super-admin/databank', label: 'Database', icon: Database },
        { to: '/erp/super-admin/worked-data', label: 'Worked Data', icon: ClipboardCheck },
      ],
    },
    {
      to: '/erp/super-admin/clients',
      label: 'Clients',
      icon: Briefcase,
      subItems: [
        { to: '/erp/super-admin/clients', label: 'Clients', icon: Briefcase },
        { to: '/erp/super-admin/pre-clients', label: 'Pre-Clients', icon: UserCheck },
      ],
    },
    { to: '/erp/super-admin/references', label: 'References', icon: Share2 },
    { to: '/erp/super-admin/fields', label: 'Fields Management', icon: Sliders },
    { to: '/erp/super-admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/erp/super-admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/erp/super-admin/activity-logs', label: 'Activity Logs', icon: ScrollText },
    { to: '/erp/super-admin/trash', label: 'Trash', icon: Trash2 },
    { to: '/erp/super-admin/removed-log', label: 'Removed Log', icon: FileX2 },
    { to: '/erp/super-admin/settings', label: 'Settings', icon: Settings },
  ],
  TELECALLING: [
    { to: '/erp/telecalling/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/erp/telecalling/tokens', label: 'Assigned Tokens', icon: Ticket },
    { to: '/erp/telecalling/work', label: 'My Work', icon: PhoneCall },
    {
      to: '/erp/telecalling/clients',
      label: 'Clients',
      icon: Briefcase,
      subItems: [
        { to: '/erp/telecalling/clients', label: 'Clients', icon: Briefcase },
        { to: '/erp/telecalling/pre-clients', label: 'Pre-Clients', icon: UserCheck },
      ],
    },
    { to: '/erp/telecalling/references', label: 'References', icon: Share2 },
    { to: '/erp/telecalling/notifications', label: 'Notifications', icon: Bell },
    { to: '/erp/telecalling/profile', label: 'Profile', icon: UserCircle },
  ],
  MARKETING: [
    { to: '/erp/marketing/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/erp/marketing/tokens', label: 'Assigned Tokens', icon: Ticket },
    { to: '/erp/marketing/work', label: 'My Work', icon: Megaphone },
    { to: '/erp/marketing/activities', label: 'Marketing Activities', icon: ScrollText },
    {
      to: '/erp/marketing/clients',
      label: 'Clients',
      icon: Briefcase,
      subItems: [
        { to: '/erp/marketing/clients', label: 'Clients', icon: Briefcase },
        { to: '/erp/marketing/pre-clients', label: 'Pre-Clients', icon: UserCheck },
      ],
    },
    { to: '/erp/marketing/notifications', label: 'Notifications', icon: Bell },
    { to: '/erp/marketing/profile', label: 'Profile', icon: UserCircle },
  ],
};

export default function ErpLayout() {
  const {
    user,
    employee,
    accounts,
    unreadNotifications,
    theme,
    toggleTheme,
    logout,
    switchAccount,
    openNewLoginTab,
    openAccountTab,
  } = useErp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const [openGroups, setOpenGroups] = useState({ Clients: true, 'Data Bank': true });
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onDocClick = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !(prev[key] ?? true) }));
  };

  const items = NAV_BY_ROLE[user?.role] || [];
  const activeItem =
    items.reduce((found, item) => {
      if (found) return found;
      if (item.subItems) {
        const sub = item.subItems.find((s) => pathname.startsWith(s.to));
        if (sub) return sub;
      }
      return pathname.startsWith(item.to) ? item : null;
    }, null) || items[0];

  useEffect(() => {
    const pageTitle = activeItem?.label ? `${activeItem.label} — DATA BANK ERP` : 'DATA BANK ERP';
    document.title = pageTitle;
  }, [activeItem?.label]);
  const notifPath =
    user?.role === 'SUPER_ADMIN'
      ? '/erp/super-admin/notifications'
      : user?.role === 'TELECALLING'
      ? '/erp/telecalling/notifications'
      : '/erp/marketing/notifications';

  const handleLogout = async () => {
    await logout();
    navigate('/erp/login', { replace: true });
  };

  const displayName = employee?.fullName || user?.username || 'User';
  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="erp-shell">
      {mobileOpen && <div className="erp-sidebar-backdrop" onClick={() => setMobileOpen(false)} />}
      <aside className={`erp-sidebar${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}>
        <div className="erp-sidebar__brand">
          <img src="/databank-logo.png" alt="DATA BANK logo" />
          <div className="erp-sidebar__title">
            <strong>DATA BANK</strong>
            <span>{user?.role?.replace('_', ' ')}</span>
          </div>
        </div>

        <nav className="erp-sidebar__nav" aria-label="ERP navigation">
          {items.map((item) => {
            const Icon = item.icon;

            if (item.subItems) {
              const isGroupActive = item.subItems.some((sub) => pathname.startsWith(sub.to));
              const isOpen = openGroups[item.label] ?? true;

              return (
                <div key={item.label} className="erp-nav-group">
                  <div
                    className={`erp-nav-item erp-nav-group__header${isGroupActive ? ' is-group-active' : ''}`}
                    onClick={() => {
                      if (collapsed) {
                        navigate(item.to);
                      } else {
                        toggleGroup(item.label);
                      }
                    }}
                    title={item.label}
                    style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <Icon size={18} style={{ flex: 'none' }} />
                      <span style={{ fontWeight: 600 }}>{item.label}</span>
                    </div>
                    {!collapsed && (
                      <span
                        style={{ display: 'inline-flex', padding: 2, color: 'inherit', opacity: 0.75 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleGroup(item.label);
                        }}
                      >
                        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </span>
                    )}
                  </div>

                  {!collapsed && isOpen && (
                    <div className="erp-nav-sublist">
                      {item.subItems.map((sub) => {
                        const SubIcon = sub.icon || Icon;
                        const isSubActive = pathname === sub.to;
                        return (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            className={({ isActive }) =>
                              `erp-nav-item erp-nav-subitem${isActive || isSubActive ? ' is-active' : ''}`
                            }
                            onClick={() => setMobileOpen(false)}
                            title={sub.label}
                          >
                            <SubIcon size={15} style={{ flex: 'none', opacity: 0.9 }} />
                            <span>{sub.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `erp-nav-item${isActive ? ' is-active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={item.label}
              >
                <Icon size={18} style={{ flex: 'none' }} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="erp-sidebar__foot">
          <button type="button" className="erp-nav-item" onClick={handleLogout} title="Logout">
            <LogOut size={18} style={{ flex: 'none' }} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className={`erp-main${collapsed ? ' is-collapsed' : ''}`}>
        <header className="erp-topbar">
          <div className="erp-topbar__left">
            <button
              type="button"
              className="erp-btn erp-btn--icon"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileOpen((v) => !v);
                else setCollapsed((v) => !v);
              }}
              aria-label="Toggle sidebar"
            >
              <Menu size={17} className="mobile-only-ico" />
            </button>
            <div>
              <h1 className="erp-topbar__title">{activeItem?.label || 'DATA BANK'}</h1>
              <div className="erp-topbar__sub">Business Data Collection & Management System</div>
            </div>
          </div>

          <div className="erp-topbar__right">
            <button
              type="button"
              className="erp-btn erp-btn--secondary erp-btn--sm"
              onClick={openNewLoginTab}
              title="Open a new tab to log in as Admin, Telecaller, or Marketing simultaneously"
              style={{ gap: 6 }}
            >
              <UserPlus size={14} />
              <span className="hide-sm">New Tab Login</span>
            </button>
            <button type="button" className="erp-btn erp-btn--icon" onClick={toggleTheme} aria-label="Toggle light/dark theme" title="Switch theme">
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button type="button" className="erp-btn erp-btn--icon" onClick={() => navigate(notifPath)} aria-label="Notifications" title="Notifications">
              <Bell size={16} />
              {unreadNotifications > 0 && <span className="erp-dot-badge">{unreadNotifications > 99 ? '99+' : unreadNotifications}</span>}
            </button>
            <div className="erp-account-wrap" ref={accountMenuRef}>
              <button
                type="button"
                className="erp-user-pill erp-user-pill--btn"
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-expanded={accountMenuOpen}
                title="Active accounts & multi-tab switcher"
              >
                <div className="erp-avatar">
                  {employee?.profileImage ? <img src={employee.profileImage} alt={displayName} /> : initials}
                </div>
                <div style={{ lineHeight: 1.2, textAlign: 'left' }}>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>{displayName}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--erp-dim)' }}>{employee?.employeeCode || user?.role}</div>
                </div>
                <ChevronDown size={14} style={{ color: 'var(--erp-dim)', marginLeft: 2 }} />
              </button>

              {accountMenuOpen && (
                <div className="erp-account-menu" role="menu">
                  <div className="erp-account-menu__head">
                    <span>Signed-In Accounts ({accounts.length || 1})</span>
                    <span>This Tab</span>
                  </div>
                  {(accounts.length > 0 ? accounts : [{ userId: user?.id, username: user?.username, fullName: displayName, role: user?.role, employeeCode: employee?.employeeCode }]).map((acc) => {
                    const isCurrent = acc.userId === user?.id;
                    const accInitials = (acc.fullName || acc.username || 'U').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
                    return (
                      <div key={acc.userId} className={`erp-account-row${isCurrent ? ' is-current' : ''}`}>
                        <button
                          type="button"
                          className="erp-account-row__btn"
                          onClick={async () => {
                            setAccountMenuOpen(false);
                            if (isCurrent) return;
                            const d = await switchAccount(acc.userId);
                            if (d?.user) navigate(roleHome(d.user.role), { replace: true });
                          }}
                        >
                          <div className="erp-avatar" style={{ width: 26, height: 26, fontSize: 11 }}>{accInitials}</div>
                          <div className="erp-account-row__meta">
                            <div className="erp-account-row__name">{acc.fullName || acc.username}</div>
                            <div className="erp-account-row__role">
                              {acc.username} · {String(acc.role || '').replace('_', ' ')}
                            </div>
                          </div>
                          {isCurrent && <Check size={14} style={{ color: 'var(--erp-primary)', flexShrink: 0 }} />}
                        </button>
                        <button
                          type="button"
                          className="erp-btn erp-btn--icon"
                          style={{ width: 28, height: 28 }}
                          onClick={() => {
                            setAccountMenuOpen(false);
                            openAccountTab(acc.userId);
                          }}
                          title={`Open ${acc.username} in a new tab`}
                        >
                          <ExternalLink size={13} />
                        </button>
                      </div>
                    );
                  })}
                  <div className="erp-account-menu__divider" />
                  <button
                    type="button"
                    className="erp-btn erp-btn--secondary erp-btn--sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => {
                      setAccountMenuOpen(false);
                      openNewLoginTab();
                    }}
                  >
                    <UserPlus size={14} /> + Login Another Account (New Tab)
                  </button>
                  <button
                    type="button"
                    className="erp-btn erp-btn--sm"
                    style={{
                      width: '100%',
                      justifyContent: 'center',
                      background: 'rgba(239, 68, 68, 0.08)',
                      color: '#dc2626',
                      border: '1px solid rgba(239, 68, 68, 0.25)',
                    }}
                    onClick={() => {
                      setAccountMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut size={14} /> Logout This Tab Only
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="erp-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
