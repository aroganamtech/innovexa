import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';

// Visible FAQ list. The same questions and answers are emitted as FAQPage JSON-LD (src/seo/schema.js),
// so structured data always matches what the visitor can read. items: [[question, answer], ...]
export default function FaqSection({ heading = 'Frequently Asked Questions', items }) {
  if (!items || !items.length) return null;
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <SectionHeading title={heading} center />
        <div className="faq">
          {items.map(([q, a]) => (
            <Reveal as="details" key={q} className="card faq__item"><summary><h3 className="faq__q">{q}</h3></summary><p>{a}</p></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
