import { Link } from 'react-router-dom';
export default function PageHero({ title, crumbs, children, bg }) {
  return (
    <header className={'phero' + (bg ? ' phero--bg' : '')} style={bg ? { '--phero-bg': `url(${bg})` } : undefined}>
      <div className="container">
        <h1 className="h-xl grad-text" style={{ display: 'inline-block' }}>{title}</h1>
        {children}
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={i} style={{ display: 'contents' }}>
                {i > 0 && <span aria-hidden>&gt;</span>}
                {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
