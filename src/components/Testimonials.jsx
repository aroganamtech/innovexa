import { Star, ExternalLink } from 'lucide-react';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';

const Stars = ({ n = 0 }) => (
  <span className="stars" aria-label={n ? `${n} out of 5 stars` : 'Rating stars'}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={18} className={i <= Math.round(n) ? 'is-on' : ''} aria-hidden />)}
  </span>
);

// Google / Justdial rating cards plus client testimonials. Values come from REVIEWS in offerings.js;
// a rating or quote is rendered only when real data has been entered.
export default function Testimonials({ data }) {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading tag={data.tag} title={data.heading} center><p className="lead">{data.text}</p></SectionHeading>
        <div className="rating-grid">
          {data.platforms.map((p, n) => (
            <Reveal key={p.name} delay={n * 0.08} className="card rating">
              <h3 className="h-md">{p.name}</h3>
              <Stars n={p.rating || 5} />
              {p.rating ? <p className="rating__val"><b>{p.rating.toFixed(1)}</b> / 5{p.count ? ` · ${p.count} reviews` : ''}</p>
                         : <p className="rating__val">Share your experience with us on {p.name}.</p>}
              <a className="btn btn--ghost btn--sm" href={p.url} target="_blank" rel="noopener noreferrer">{p.cta}<ExternalLink size={14} /></a>
            </Reveal>
          ))}
        </div>
        {data.items.length > 0 && (
          <div className="grid-3" style={{ marginTop: 24 }}>
            {data.items.map((t, n) => (
              <Reveal key={t.name} delay={(n % 3) * 0.08} className="card quote">
                <Stars n={t.rating || 5} />
                <p>“{t.text}”</p>
                <p className="quote__by"><b>{t.name}</b>{t.role ? <span> · {t.role}</span> : null}</p>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
