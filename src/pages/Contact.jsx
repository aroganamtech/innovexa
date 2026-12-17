import { Phone, MapPin, Mail } from 'lucide-react';
import { CONTACT, SITE } from '../data/content.js';
import usePageMeta from '../hooks/usePageMeta.js';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import ContactForm from '../components/ContactForm.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import FaqSection from '../components/FaqSection.jsx';
import RelatedServices from '../components/RelatedServices.jsx';

export default function Contact() {
  usePageMeta('Contact Us – Innovexa');
  const c = CONTACT;
  return (
    <>
      <PageHero title={c.pageTitle} bg={c.heroBg} />
      <section className="section">
        <div className="container">
          <SectionHeading tag={c.tag} title={c.heading} center><p className="lead">{c.text}</p></SectionHeading>
          <div className="contact-grid">
            <Reveal className="card contact-item"><MapPin color="#d28bff" /><p>{c.address}</p><h3>{SITE.hydName}</h3><a className="link-arrow" href={SITE.directionsLink} target="_blank" rel="noopener noreferrer">Get Directions</a></Reveal>
            <Reveal className="card contact-item" delay={0.04}><MapPin color="#d28bff" /><p>{c.kovilpattiAddress}</p><h3>{SITE.kovilpatti.name}</h3></Reveal>
            <Reveal className="card contact-item" delay={0.08}><Phone color="#d28bff" /><a href={SITE.phoneHref}>{c.phone}</a><h3>{c.phoneLabel}</h3></Reveal>
            <Reveal className="card contact-item" delay={0.16}><Mail color="#d28bff" /><a href={'mailto:' + c.email}>{c.email}</a><h3>{c.emailLabel}</h3></Reveal>
          </div>
          <Reveal style={{ marginTop: 32 }}><ContactForm /></Reveal>
          <div className="map-row">
            <Reveal className="frame"><img src={c.sideImage} alt="QR code linking to Innovexa on Google" width="430" height="430" loading="lazy" /></Reveal>
            <Reveal delay={0.1}>
              <iframe className="map" title="Innovexa location — 17°26'45.6&quot;N 78°23'04.9&quot;E" src={SITE.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </Reveal>
          </div>
        </div>
      </section>
      <FaqSection heading={c.faq.heading} items={c.faq.items} />
      <RelatedServices />
    </>
  );
}
