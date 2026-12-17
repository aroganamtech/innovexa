import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube } from 'lucide-react';
import { SITE, FOOTER_LINKS, POSTS } from '../data/content.js';

export default function Footer() {
  const recent = POSTS.map((p) => ({ ...p }));
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link to="/" className="footer__logo"><img src={SITE.logo} alt="Innovexa logo" loading="lazy" /></Link>
            <h3>| About Innovexa</h3>
            <p style={{ fontSize: 14 }}>{SITE.footerAbout}</p>
            <div className="footer__social">
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={15} /> Instagram</a>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={15} /> Facebook</a>
              <span title="No public URL on the original site"><Twitter size={15} /> Twitter</span>
              <span title="No public URL on the original site"><Youtube size={15} /> Youtube</span>
            </div>
          </div>
          <div>
            <h3>Services</h3>
            <ul>{FOOTER_LINKS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
          </div>
          <div className="recent">
            <h3>| Recent Posts</h3>
            <ul>{recent.map((p) => <li key={p.slug}><Link to={p.path}><img src={p.thumb} alt={p.imageAlt} loading="lazy" /><span>{p.title}</span></Link></li>)}</ul>
          </div>
          <div className="footer__contact">
            <h3>| Location</h3>
            <p style={{ fontSize: 14, marginBottom: 8 }}><b>{SITE.hydName}:</b> {SITE.footerAddress}</p>
            <p style={{ fontSize: 14, marginBottom: 16 }}><b>{SITE.kovilpatti.name}:</b> {SITE.kovilpatti.inline}</p>
            <div><b>Call Us</b><a href={SITE.phoneHref}>{SITE.phone}</a></div>
            <div><b>E-Mail</b><a href={'mailto:' + SITE.email}>{SITE.email}</a></div>
          </div>
        </div>
        <div className="footer__bottom"><span>{SITE.copyright}</span><span>innovexa</span></div>
      </div>
    </footer>
  );
}
