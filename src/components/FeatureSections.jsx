import { Check } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import Button from './Button.jsx';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';

export default function FeatureSections({ heading, sub, sections }) {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        {heading && <SectionHeading title={heading} center>{sub && <p className="lead">{sub}</p>}</SectionHeading>}
        <div className="grid-3">
          {sections.map((s, n) => (
            <Reveal key={s.title} delay={(n % 3) * 0.08} className="card feature">
              <h3 className="h-md">{s.title}</h3>
              {s.sub && <span className="feature__sub">{s.sub}</span>}
              <p>{s.text}</p>
              <ul className="check-list">{s.items.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
              <div className="feature__cta"><Button to={'/contact-us/?topic=' + encodeURIComponent(s.title)} size="sm" icon={<ArrowRight size={15} />}>Enquire Now</Button></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
