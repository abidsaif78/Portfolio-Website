import { lazy, Suspense, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { LanguageProvider } from './context/LanguageContext';
import { AdminProvider } from './context/AdminContext';
import { useLanguage } from './hooks/useLanguage';
import { useLocale } from './hooks/useLocale';
import { useBreakpoint } from './hooks/useBreakpoint';
import { useAdmin } from './hooks/useAdmin';
import ContactIcon from './components/ContactIcon';
import { resolveSeo } from './data/seo';
import SmoothScroll from './components/SmoothScroll';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import WorkSection from './components/WorkSection';
import ExperienceSection from './components/ExperienceSection';
import AboutSection from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import TestimonialsSection from './components/TestimonialsSection';
import ContactSection from './components/ContactSection';
import UxExtras from './components/UxExtras';
import PageDeck from './components/PageDeck';
import { DECK_ON } from './hooks/deck';

const AdminApp = lazy(() => import('./admin/Login'));
const SECTIONS = {
  work: WorkSection, experience: ExperienceSection, about: AboutSection,
  services: ServicesSection, testimonials: TestimonialsSection, contact: ContactSection,
};

/* ── Footer ─────────────────────────────────────────── */
function Footer() {
  const content = useLocale();
  const { lang } = useLanguage();
  const { isMobile, isTablet } = useBreakpoint();
  const pages = lang === 'ar'
    ? [{ l: 'أعمالي', h: '#work' }, { l: 'خبراتي', h: '#experience' }, { l: 'عني', h: '#about' }, { l: 'خدماتي', h: '#services' }, { l: 'التقييمات', h: '#testimonials' }, { l: 'تواصل', h: '#contact' }]
    : [{ l: 'Work', h: '#work' }, { l: 'Experience', h: '#experience' }, { l: 'About', h: '#about' }, { l: 'Services', h: '#services' }, { l: 'Reviews', h: '#testimonials' }, { l: 'Contact', h: '#contact' }];
  const { sections } = useAdmin();
  const hidden = sections.filter(x => !x.visible).map(x => `#${x.id}`);
  const socials = [
    { label: 'Behance',  href: content.contact.behance },
    { label: 'LinkedIn', href: content.contact.linkedin },
    { label: 'Facebook', href: content.contact.facebook },
    { label: 'YouTube',  href: content.contact.youtube },
    { label: 'Email',    href: `mailto:${content.contact.email}` },
  ];
  return (
    <footer style={{ background: 'var(--bg-card)', padding: isMobile ? '48px 20px 32px' : isTablet ? '52px 40px 36px' : '56px 80px 36px', borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : '1.5fr 1fr 1fr', gap: isMobile ? '48px' : '80px', alignItems: 'start', marginBottom: '60px' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '26px', letterSpacing: '-0.04em', color: 'var(--text-light)', marginBottom: '6px' }}>{content.nav.name}</div>
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 500, letterSpacing: '0.1em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '18px' }}>{content.nav.subtitle}</div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.75, color: 'var(--text-muted)', maxWidth: '280px', marginBottom: '20px' }}>
            {content.text.footerBlurb} {content.contact.location}. {content.contact.availability}.
          </p>
          <a href={`mailto:${content.contact.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.02em' }}><ContactIcon name="email" />{content.contact.email}</a>
        </div>
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '20px' }}>{lang === 'ar' ? 'روابط' : 'Navigation'}</p>
          {pages.filter(({ h }) => !hidden.includes(h)).map(({ l, h }) => (<a key={l} href={h} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-light)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}><ContactIcon name={h.slice(1)} />{l}</a>))}
        </div>
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '20px' }}>Connect</p>
          {socials.filter(({ href }) => href).map(({ label, href }) => (<a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-light)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}><ContactIcon name={label.toLowerCase()} />{label} ↗</a>))}
          <div style={{ marginTop: '28px' }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '10px' }}>Location</p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.65, display: 'flex', gap: '10px' }}><span style={{ paddingTop: '3px', display: 'flex' }}><ContactIcon name="location" /></span><span>{content.contact.location}<br />{content.contact.availability}</span></p>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: '20px', paddingTop: '28px', borderTop: '1px solid var(--border)' }}>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}>© 2026 {content.nav.name} · All rights reserved.</p>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = 'var(--text-light)'} onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
          {lang === 'ar' ? 'العودة للأعلى ↑' : 'Back to top ↑'}
        </button>
      </div>
    </footer>
  );
}

/* ── Inner App (needs AdminProvider context) ─────────── */
function PortfolioApp() {
  const { lang } = useLanguage();
  const site = useAdmin();
  const { sections } = site;
  const { title, description } = resolveSeo(site, lang);
  const visible = sections.filter(x => x.visible);

  return (
    <>
      <Helmet>
        <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} />
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="theme-color" content="#080808" />
      </Helmet>
      <SmoothScroll>
        <UxExtras />
        <Navigation />
        {DECK_ON ? (
          <main>
            <PageDeck pages={[
              { id: 'hero', node: <Hero /> },
              ...visible.map(({ id }, i) => {
                const Section = SECTIONS[id];
                return { id, node: <>{<Section />}{i === visible.length - 1 && <Footer />}</> };
              }),
            ]} />
          </main>
        ) : (
          <main style={{ position: 'relative', zIndex: 1 }}>
            <Hero />
            {visible.map(({ id }) => {
              const Section = SECTIONS[id];
              return <Section key={id} />;
            })}
            <Footer />
          </main>
        )}
      </SmoothScroll>
    </>
  );
}

/* ── Root ─────────────────────────────────────────────── */
const isAdminRoute = () => window.location.hash === '#admin';

export default function App() {
  const [admin] = useState(isAdminRoute);

  useEffect(() => {
    // Entering or leaving the editor reloads, so each side starts clean.
    const onHash = () => { if (isAdminRoute() !== admin) window.location.reload(); };
    const onKey = e => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') window.location.hash = 'admin';
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey); };
  }, [admin]);

  if (admin) return <Suspense fallback={null}><AdminApp /></Suspense>;

  return (
    <LanguageProvider>
      <AdminProvider>
        <PortfolioApp />
      </AdminProvider>
    </LanguageProvider>
  );
}
