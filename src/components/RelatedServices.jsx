import { Link, useLocation } from 'react-router-dom';
import SectionHeading from './SectionHeading.jsx';
import { RELATED, LINK_TEXT } from '../seo/related.js';
import { normalizePath } from '../seo/pages.js';

// Contextual internal links with descriptive anchor text (see src/seo/related.js).
export default function RelatedServices({ heading = 'Explore Related Services' }) {
  const { pathname } = useLocation();
  const keys = RELATED[normalizePath(pathname)];
  if (!keys) return null;
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <SectionHeading title={heading} center />
        <ul className="chips chips--links">
          {keys.map((k) => <li key={k}><Link to={LINK_TEXT[k][0]}>{LINK_TEXT[k][1]}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
