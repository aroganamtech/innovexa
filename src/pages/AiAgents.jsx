import { ArrowRight, Check } from 'lucide-react';
import { AI_PAGE as A } from '../data/offerings.js';
import { SITE } from '../data/content.js';
import usePageMeta from '../hooks/usePageMeta.js';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Button from '../components/Button.jsx';
import FaqSection from '../components/FaqSection.jsx';
import RelatedServices from '../components/RelatedServices.jsx';

const enquiry = (t) => '/contact-us/?topic=' + encodeURIComponent(t);
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

// Shared long-form service page. Used by the AI Agents page (default data)
// and the AI-Powered Website Design & Development page (data prop).
export default function AiAgents({ data = A }) {
  const D = data;
  const topic = D.topic || 'AI Agents, Agentic AI & WhatsApp Automation';
  usePageMeta(D.metaTitle);
  return (
    <>
      <PageHero title={D.title} bg={D.heroBg} crumbs={[{ label: 'Innovexa', to: '/' }, { label: D.crumb }]}>
        <p className="lead" style={{ marginTop: 14 }}>{D.subtitle}</p>
      </PageHero>

      <section className="section">
        <div className="container ai-intro">
          <Reveal className="stack" style={{ textAlign: 'center', justifyItems: 'center' }}>
            {D.headline && <h2 className="h-lg" style={{ maxWidth: 900 }}>{D.headline}</h2>}
            {list(D.intro).map((p, i) => <p key={i} className="lead" style={{ maxWidth: 880 }}>{p}</p>)}
            <ul className="chips">{D.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <Button to={enquiry(topic)} icon={<ArrowRight size={16} />}>{D.ctas[0]}</Button>
              <Button to={enquiry(topic)} variant="ghost">{D.ctas[1]}</Button>
            </div>
          </Reveal>
        </div>
      </section>

      {D.blocks.map((b) => (
        <section className="section" style={{ paddingTop: 0 }} key={b.no}>
          <div className="container">
            <div className={'split ai-split' + (b.flip ? ' is-flip' : '')}>
              <Reveal className="frame"><img src={b.img} alt={b.imgAlt} width="1200" height="800" loading="lazy" /></Reveal>
              <Reveal className="stack" delay={0.1}>
                <span className="eyebrow">{b.no} · {b.tag}</span>
                <h2 className="h-lg">{b.title}</h2>
                {b.paras.map((p, i) => <p key={i} className="lead">{p}</p>)}
              </Reveal>
            </div>
            <div className={'ai-lists' + (b.list ? '' : ' ai-lists--one')}>
              <Reveal className="card feature">
                <h3 className="h-md">{b.featuresTitle || 'Key Features'}</h3>
                <ul className="check-list check-list--2">{b.features.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
              </Reveal>
              {b.list && (
                <Reveal className="card feature" delay={0.08}>
                  <h3 className="h-md">{b.listTitle}</h3>
                  <ul className="check-list">
                    {b.list.map((t) => {
                      const i = t.indexOf(': ');
                      return <li key={t}><Check size={16} />{i > 0 ? <span><b>{t.slice(0, i)}:</b> {t.slice(i + 2)}</span> : t}</li>;
                    })}
                  </ul>
                </Reveal>
              )}
            </div>
            {b.more && (
              <div className="ai-more">
                {b.more.map((m) => (
                  <Reveal className="card feature" key={m.title}>
                    <h3 className="h-md">{m.title}</h3>
                    <ul className="check-list">{m.items.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
                  </Reveal>
                ))}
              </div>
            )}
            {b.workflow && (
              <Reveal className="card workflow">
                <h3 className="h-md">{b.workflowTitle}</h3>
                <ol className="workflow__flow">{b.workflow.map((w, i) => <li key={w}><span>{i + 1}</span>{w}</li>)}</ol>
              </Reveal>
            )}
            {b.callout && (
              <Reveal className="card callout"><h3 className="h-md">{b.callout.title}</h3><p>{b.callout.text}</p></Reveal>
            )}
            {b.note && <p className="ai-note">{b.note}</p>}
            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <Button to={enquiry(b.tag)} icon={<ArrowRight size={16} />}>{b.cta}</Button>
            </div>
          </div>
        </section>
      ))}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHeading title={D.why.heading} center />
          {D.why.items ? (
            <div className="grid-3">
              {D.why.items.map(([t, d], n) => (
                <Reveal key={t} delay={(n % 3) * 0.08} className="card point"><h3 className="h-md">{t}</h3><p>{d}</p></Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="card feature" style={{ maxWidth: 980, margin: '0 auto' }}>
              <ul className="check-list check-list--2">{D.why.list.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
            </Reveal>
          )}
        </div>
      </section>

      {(D.panels || []).map((pn) => (
        <section className="section" style={{ paddingTop: 0 }} key={pn.heading}>
          <div className="container">
            <SectionHeading title={pn.heading} center />
            <div className="ai-lists">
              {pn.cards.map((c, i) => (
                <Reveal className="card feature" key={c.title} delay={i * 0.08}>
                  <h3 className="h-md">{c.title}</h3>
                  <ul className="check-list">{c.items.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
                </Reveal>
              ))}
            </div>
            {pn.callout && <Reveal className="card callout"><h3 className="h-md">{pn.callout.title}</h3><p>{pn.callout.text}</p></Reveal>}
          </div>
        </section>
      ))}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHeading title={D.process.heading} center>
            {D.process.flow && <p className="lead" style={{ textAlign: 'center', fontWeight: 600 }}>{D.process.flow}</p>}
          </SectionHeading>
          <ol className="steps steps--6">
            {D.process.steps.map(([t, d], n) => (
              <Reveal as="li" key={t} delay={n * 0.06} className="card step"><span className="step__no">0{n + 1}</span><h3 className="h-md">{t}</h3><p>{d}</p></Reveal>
            ))}
          </ol>
        </div>
      </section>

      <FaqSection heading={D.faq?.heading} items={D.faq?.items} />
      <RelatedServices />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="cta">
            {D.final.kicker && <span className="eyebrow">{D.final.kicker}</span>}
            {D.final.sub && <p style={{ fontWeight: 600, maxWidth: 820 }}>{D.final.sub}</p>}
            <h2 className="h-lg">{D.final.heading}</h2>
            <p>{D.final.text}</p>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <Button to={enquiry(topic)} icon={<ArrowRight size={16} />}>{D.final.ctas[0]}</Button>
              <Button to={enquiry(topic)} variant="ghost">{D.final.ctas[1]}</Button>
              <Button to="/contact-us/" variant="ghost">{D.final.ctas[2]}</Button>
            </div>
            <p style={{ fontSize: 14 }}>{D.final.line && <>{D.final.line}<br /></>}Email: <a href={'mailto:' + SITE.email}>{SITE.email}</a> · Website: innovexa.in</p>
          </Reveal>
          {D.note && <p style={{ fontSize: 13, color: 'var(--text-dim)', textAlign: 'center', maxWidth: 900, margin: '22px auto 0' }}>{D.note}</p>}
        </div>
      </section>
    </>
  );
}
