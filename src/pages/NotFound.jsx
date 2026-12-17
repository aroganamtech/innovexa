import PageHero from '../components/PageHero.jsx';
import Button from '../components/Button.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
export default function NotFound() {
  usePageMeta('Page Not Found – Innovexa');
  return (
    <>
      <PageHero title="404" />
      <section className="section"><div className="container" style={{ textAlign: 'center' }}><p className="lead" style={{ marginBottom: 24 }}>This page can’t be found.</p><Button to="/">Home</Button></div></section>
    </>
  );
}
