import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { SITE } from '../data/content.js';

// VITE_CONTACT_ENDPOINT: URL accepting a JSON POST (e.g. a Formspree/Getform/own endpoint).
// Without it, submitting opens the visitor's email app addressed to SITE.email with the message filled in.
const ENDPOINT = import.meta.env?.VITE_CONTACT_ENDPOINT || '';
// VITE_WEB3FORMS_KEY: free access key from web3forms.com; messages are emailed to the address the key was created with.
const W3F_KEY = import.meta.env?.VITE_WEB3FORMS_KEY || '';

export default function ContactForm({ courses, topicLabel }) {
  const [params] = useSearchParams();
  const topic = (params.get('topic') || '').slice(0, 80);
  const [v, setV] = useState({ name: '', email: '', phone: '', course: '', message: topic ? `I would like to enquire about ${topic}.` : '' });
  const [errs, setErrs] = useState({});
  const [st, setSt] = useState('idle');
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!v.name.trim()) er.name = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = 'Please enter a valid email address.';
    if (!v.message.trim()) er.message = 'Please enter a message.';
    setErrs(er);
    if (Object.keys(er).length) return;
    if (!ENDPOINT && !W3F_KEY) {
      const body = `${v.course ? 'Course: ' + v.course + '\n' : ''}${v.message}\n\n${v.name}\n${v.email}${v.phone ? '\n' + v.phone : ''}`;
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Message from ' + v.name)}&body=${encodeURIComponent(body)}`;
      setSt('mailto');
      return;
    }
    setSt('sending');
    try {
      const payload = W3F_KEY
        ? { access_key: W3F_KEY, subject: `Innovexa website enquiry from ${v.name}`, from_name: 'Innovexa Website', botcheck: '', ...v }
        : v;
      const r = await fetch(W3F_KEY ? 'https://api.web3forms.com/submit' : ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === false) throw new Error();
      setSt('ok'); setV({ name: '', email: '', phone: '', course: '', message: '' });
    } catch { setSt('error'); }
  };

  return (
    <form className="form card contact-form" onSubmit={submit} noValidate>
      <div className="form__row">
        <div className="field"><label htmlFor="cf-name">Name *</label><input id="cf-name" autoComplete="name" value={v.name} onChange={set('name')} aria-invalid={!!errs.name} />{errs.name && <span className="err">{errs.name}</span>}</div>
        <div className="field"><label htmlFor="cf-email">Email *</label><input id="cf-email" type="email" autoComplete="email" value={v.email} onChange={set('email')} aria-invalid={!!errs.email} />{errs.email && <span className="err">{errs.email}</span>}</div>
      </div>
      <div className="field"><label htmlFor="cf-phone">Phone</label><input id="cf-phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} /></div>
      {courses && (
        <div className="field"><label htmlFor="cf-course">Course</label>
          <select id="cf-course" value={v.course} onChange={set('course')}>
            <option value="">Select a course</option>
            {courses.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></div>
      )}
      <div className="field"><label htmlFor="cf-msg">Message *</label><textarea id="cf-msg" rows="5" value={v.message} onChange={set('message')} aria-invalid={!!errs.message} />{errs.message && <span className="err">{errs.message}</span>}</div>
      <div><button className="btn btn--primary" type="submit" disabled={st === 'sending'}>{st === 'sending' ? 'Sending…' : 'Send'}<Send size={16} /></button></div>
      <div aria-live="polite">
        {st === 'ok' && <p className="notice notice--ok">Your message was sent.</p>}
        {st === 'mailto' && <p className="notice notice--ok">Your email app was opened with your message. Press send there to deliver it to {SITE.email}.</p>}
        {st === 'error' && <p className="notice notice--err">Your message could not be sent. Please try again or email {SITE.email}.</p>}
      </div>
    </form>
  );
}
