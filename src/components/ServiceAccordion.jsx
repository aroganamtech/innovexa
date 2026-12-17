import { useState } from 'react';
import { ChevronDown, ArrowRight, Check } from 'lucide-react';
import Button from './Button.jsx';

// One-open-at-a-time accordion listing every Innovexa service.
export default function ServiceAccordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="acc" role="list">
      {items.map((it, n) => {
        const on = open === n;
        return (
          <div key={it.to} className={'acc__item' + (on ? ' is-open' : '')} role="listitem">
            <h3 className="acc__head">
              <button type="button" aria-expanded={on} aria-controls={'acc-p-' + n} id={'acc-b-' + n} onClick={() => setOpen(on ? -1 : n)}>
                <span className="acc__no">0{n + 1}</span>
                <span className="acc__title">{it.label}</span>
                <ChevronDown size={20} className="acc__chev" aria-hidden />
              </button>
            </h3>
            <div className="acc__panel" id={'acc-p-' + n} role="region" aria-labelledby={'acc-b-' + n} hidden={!on}>
              <div className="acc__body">
                <img src={it.img} alt={it.alt} width="1200" height="800" loading="lazy" />
                <div className="acc__text">
                  <p className="lead">{it.desc}</p>
                  <ul className="check-list">{it.points.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
                  <div><Button to={it.to} variant="ghost" size="sm" icon={<ArrowRight size={14} />}>Learn More<span className="sr-only"> about {it.label} in Hyderabad</span></Button></div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
