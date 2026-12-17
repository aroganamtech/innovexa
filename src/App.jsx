import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './layouts/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import SimplePage from './pages/SimplePage.jsx';
import AiAgents from './pages/AiAgents.jsx';
import { WEB_PAGE, SCHOOL_PAGE } from './data/offerings.js';
import Contact from './pages/Contact.jsx';
import BlogPost from './pages/BlogPost.jsx';
import NotFound from './pages/NotFound.jsx';
import { POSTS, SERVICE_PAGES } from './data/content.js';
import { updateFavicon } from './utils/dynamicFavicon.js';

const ErpApp = lazy(() => import('./erp/ErpApp.jsx'));

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    updateFavicon(pathname);
  }, [pathname]);

  return (
    <Routes>
      <Route
        path="/erp/*"
        element={
          <Suspense fallback={<div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#071024', color: '#f8fafc' }}>Loading DATA BANK ERP…</div>}>
            <ErpApp />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about-us/" element={<About />} />
        <Route path="/website-designing-services/" element={<AiAgents data={WEB_PAGE} />} />
        <Route path="/software-development/" element={<SimplePage page={SERVICE_PAGES.software} />} />
        <Route path="/ai-agents-whatsapp-automation/" element={<AiAgents />} />
        <Route path="/seo-services/" element={<Navigate to="/digital-marketing-services/" replace />} />
        <Route path="/digital-marketing-services/" element={<SimplePage page={SERVICE_PAGES.marketing} />} />
        <Route path="/domain-hosting-services/" element={<SimplePage page={SERVICE_PAGES.hosting} />} />
        <Route path="/school-erp-software/" element={<AiAgents data={SCHOOL_PAGE} />} />
        <Route path="/training-placement/" element={<SimplePage page={SERVICE_PAGES.training} />} />
        <Route path="/contact-us/" element={<Contact />} />
        {POSTS.map((p) => (
          <Route key={p.slug} path={p.path} element={<BlogPost post={p} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
