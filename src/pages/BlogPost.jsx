import { useState } from 'react';
import { getComments, getAllComments, addComment, getSaved, setSaved, COMMENT_ENDPOINT } from '../lib/comments.js';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Calendar, Tag, User } from 'lucide-react';
import { POSTS } from '../data/content.js';
import usePageMeta from '../hooks/usePageMeta.js';
import PageHero from '../components/PageHero.jsx';
import Reveal from '../components/Reveal.jsx';
import PostCard from '../components/PostCard.jsx';
import RelatedServices from '../components/RelatedServices.jsx';

// Set VITE_COMMENT_ENDPOINT (a URL that accepts a JSON POST) to enable comment submission.
const NEXT = POSTS.find((p) => p.slug === 'transforming'); // live site links both posts to this one

function CommentForm({ post, onPosted }) {
  const saved = getSaved();
  const [v, setV] = useState({ comment: '', name: saved?.name || '', email: saved?.email || '', website: saved?.website || '', save: !!saved });
  const [errs, setErrs] = useState({});
  const [state, setState] = useState({ s: 'idle' });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!v.comment.trim()) er.comment = 'Please enter a comment.';
    if (!v.name.trim()) er.name = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = 'Please enter a valid email address.';
    setErrs(er);
    if (Object.keys(er).length) return;
    setState({ s: 'sending' });
    const entry = { id: Date.now(), at: Date.now(), name: v.name.trim(), website: v.website.trim(), comment: v.comment.trim() };
    if (v.save) setSaved({ name: v.name, email: v.email, website: v.website }); else setSaved(null);
    let remote = true;
    if (COMMENT_ENDPOINT) {
      try {
        const r = await fetch(COMMENT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ post: post.path, ...v }) });
        remote = r.ok;
      } catch { remote = false; }
    }
    addComment(post.path, entry);
    onPosted();
    setV((x) => ({ ...x, comment: '' }));
    setState({ s: remote ? 'ok' : 'error' });
  };
  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2 className="h-md">Leave A Reply</h2>
      <p style={{ color: 'var(--text-dim)', fontSize: 14 }}>Your email address will not be published. Required fields are marked *</p>
      <div className="field"><label htmlFor="c-comment">Comment *</label><textarea id="c-comment" rows="5" value={v.comment} onChange={set('comment')} aria-invalid={!!errs.comment} />{errs.comment && <span className="err">{errs.comment}</span>}</div>
      <div className="field"><label htmlFor="c-name">Name *</label><input id="c-name" value={v.name} onChange={set('name')} aria-invalid={!!errs.name} />{errs.name && <span className="err">{errs.name}</span>}</div>
      <div className="field"><label htmlFor="c-email">Email *</label><input id="c-email" type="email" value={v.email} onChange={set('email')} aria-invalid={!!errs.email} />{errs.email && <span className="err">{errs.email}</span>}</div>
      <div className="field"><label htmlFor="c-web">Website</label><input id="c-web" value={v.website} onChange={set('website')} /></div>
      <label className="check"><input type="checkbox" checked={v.save} onChange={set('save')} /> Save my name, email, and website in this browser for the next time I comment.</label>
      <div><button className="btn btn--primary" type="submit" disabled={state.s === 'sending'}>{state.s === 'sending' ? 'Sending…' : 'Post Comment'}</button></div>
      <div aria-live="polite">
        {state.s === 'ok' && <p className="notice notice--ok">Your comment was posted.</p>}
        {state.s === 'error' && <p className="notice notice--err">Your comment is shown here, but it could not be delivered to the server.</p>}
      </div>
    </form>
  );
}

export default function BlogPost({ post }) {
  usePageMeta(post.pageTitle + ' – Innovexa');
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [, bump] = useState(0);
  const comments = getComments(post.path);
  const recent = getAllComments().slice(0, 5);
  const others = POSTS.filter((p) => p.slug !== post.slug);
  const doSearch = (e) => {
    e.preventDefault();
    const m = POSTS.find((p) => p.title.toLowerCase().includes(q.trim().toLowerCase()) || p.pageTitle.toLowerCase().includes(q.trim().toLowerCase()));
    if (q.trim() && m) nav(m.path);
    else setQ('');
  };
  return (
    <>
      {post.hasMeta ? (
        <PageHero title={post.pageTitle} crumbs={[{ label: 'Innovexa', to: '/' }, { label: 'Blog' }, { label: 'Technology' }, { label: post.pageTitle }]} />
      ) : (
        <PageHero title={post.pageTitle} />
      )}
      <section className="section">
        <div className="container post-layout">
          <article>
            <img className="frame" src={post.heroImage || post.image} alt={post.imageAlt} style={{ width: '100%', marginBottom: 32 }} />
            <div className="prose">
              {post.blocks.map(([t, c], i) =>
                t === 'h' ? <h2 key={i}>{c}</h2> : t === 'ul' ? <ul key={i}>{c.map((x) => <li key={x}>{x}</li>)}</ul> : <p key={i}>{c}</p>
              )}
            </div>
            <RelatedServices heading="Our Related Services" />
            {post.hasMeta && (
              <div className="post-meta" style={{ margin: '36px auto 0', maxWidth: 860 }}>
                <span><Calendar size={14} style={{ verticalAlign: -2 }} /> {post.date}</span>
                <span>Leave A Comment <small>On {post.title}</small></span>
                <span><b>{post.category}</b></span>
                {post.tags && <span className="tags"><Tag size={14} /> <b>Tags</b> {post.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</span>}
                <span><User size={14} style={{ verticalAlign: -2 }} /> About Author: <b>Admin</b></span>
              </div>
            )}
            <div style={{ maxWidth: 860, margin: '36px auto 0' }}>
              {post.hasMeta && (
                <p style={{ marginBottom: 28 }}><small style={{ color: 'var(--text-dim)' }}>Post Navigation</small><br />
                  <Link className="link-arrow" to={NEXT.path}>{NEXT.pageTitle}</Link></p>
              )}
              {post.hasMeta && comments.length > 0 && (
                <div className="comments">
                  <h2 className="h-md">{comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}</h2>
                  <ol>{comments.map((c) => (
                    <li key={c.id} className="card comment">
                      <b>{c.website ? <a href={/^https?:\/\//.test(c.website) ? c.website : 'https://' + c.website} rel="nofollow noopener noreferrer" target="_blank">{c.name}</a> : c.name}</b>
                      <small>{new Date(c.at).toLocaleString()}</small>
                      <p>{c.comment}</p>
                    </li>))}</ol>
                </div>
              )}
              {post.hasMeta && <CommentForm post={post} onPosted={() => bump((n) => n + 1)} />}
            </div>
          </article>
          {post.hasMeta && (
            <aside className="side" aria-label="Sidebar">
              <div className="card widget">
                <h3>Search</h3>
                <form className="search" onSubmit={doSearch} role="search">
                  <div className="field" style={{ flex: 1 }}><label className="sr" htmlFor="s" style={{ position: 'absolute', left: -9999 }}>Search</label><input id="s" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" /></div>
                  <button className="btn btn--primary btn--sm" type="submit" aria-label="Search"><Search size={16} /></button>
                </form>
              </div>
              <div className="card widget">
                <h3>Recent Posts</h3>
                <ul style={{ display: 'grid', gap: 12 }}>{POSTS.map((p) => <li key={p.slug}><Link to={p.path}>{p.pageTitle}</Link></li>)}</ul>
              </div>
              <div className="card widget"><h3>Recent Comments</h3>{recent.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No comments to show.</p> : (
                  <ul style={{ display: 'grid', gap: 12, fontSize: 14 }}>{recent.map((c) => <li key={c.id}>{c.name} on <Link to={c.path}>{(POSTS.find((p) => p.path === c.path) || {}).pageTitle}</Link></li>)}</ul>
                )}</div>
              <div className="card widget">
                <h3>Related Post</h3>
                <ul style={{ display: 'grid', gap: 12 }}>{others.map((p) => <li key={p.slug}><Link to={p.path}><img src={p.thumb} alt={p.imageAlt} />{p.title}</Link></li>)}</ul>
              </div>
            </aside>
          )}
        </div>
      </section>
    </>
  );
}
