import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HOME } from '../data/content.js';
export default function PostCard({ post }) {
  return (
    <article className="card post-card">
      <Link to={post.path} className="post-card__img" tabIndex={-1} aria-hidden><img src={post.image} alt={post.imageAlt} loading="lazy" /></Link>
      <div className="post-card__body">
        <h3 className="h-md" style={{ fontSize: 19 }}><Link to={post.path}>{post.title}</Link></h3>
        <p>{post.excerpt}</p>
        <Link to={post.path} className="link-arrow">{HOME.blog.readMore} <ArrowRight size={16} /></Link>
      </div>
    </article>
  );
}
