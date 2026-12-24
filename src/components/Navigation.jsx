import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Volume2, VolumeX, SlidersHorizontal, X } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { useAdmin } from '../hooks/useAdmin';
import AccountLinks from './AccountLinks';
import { useLanguage } from '../hooks/useLanguage';
import { useBreakpoint } from '../hooks/useBreakpoint';
import Magnetic from './Magnetic';
import '../nav.css';
import NavPill from './NavPill';
import SectionDots from './SectionDots';
import MobileMenu from './MobileMenu';
import { useActiveSection } from '../hooks/useActiveSection';
import { toggleMute, getIsMuted } from '../utils/audio';

export default function Navigation() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const [menuOpenState, setMenuOpen] = useState(false);
  // Older visits stored 'dark' automatically, so only a stored 'light' counts as a choice.
  const [choice, setChoice] = useState(() => localStorage.getItem('theme_choice') || (localStorage.getItem('theme') === 'light' ? 'light' : null));
  const { theme: style, forcedMode } = useAdmin();
  const theme = forcedMode || choice || style.mode || 'dark';
  const [isMuted, setIsMuted] = useState(getIsMuted());
  const content = useLocale();
  const { lang, setLang } = useLanguage();
  const { isMobile, isTablet } = useBreakpoint();
  const isSmall = isMobile || isTablet;
  const menuOpen = isSmall && menuOpenState;

  const handleMuteToggle = () => {
    setIsMuted(toggleMute());
  };

  useEffect(() => {
    if (!moreOpen) return undefined;
    const away = (e) => { if (!moreRef.current?.contains(e.target)) setMoreOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [moreOpen]);

  useEffect(() => {
    const unsub = scrollY.on('change', (v) => {
      setScrolled(v > 60);
      // Slide away when scrolling down past the hero, return on the way back up.
      const hide = v > 600 && v > (scrollY.getPrevious() ?? 0);
      setTucked(hide);
      if (hide) setMoreOpen(false);
    });
    return unsub;
  }, [scrollY]);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme_choice', next);
    setChoice(next);
  };

  const { sections } = useAdmin();
  const hidden = sections.filter(x => !x.visible).map(x => `#${x.id}`);
  const t = content.text;
  const allLinks = [
    { label: t.navWork, href: '#work' }, { label: t.navExperience, href: '#experience' },
    { label: t.navAbout, href: '#about' }, { label: t.navContact, href: '#contact' },
    { label: t.navResume || 'Resume', href: `${import.meta.env.BASE_URL}Abid_Saif_CV.pdf`, download: true },
  ];
  const links = allLinks.filter(({ href }) => !hidden.includes(href));

  const active = useActiveSection(links.filter((l) => l.href.startsWith('#')).map((l) => l.href.slice(1)));
  const askSearch = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));

  const navBg       = (scrolled && isSmall) ? 'rgba(var(--bg-dark-rgb),0.96)' : 'transparent';
  const borderColor = (scrolled && isSmall) ? 'var(--border-h)' : 'transparent';
  const textColor   = 'var(--text-light)';

  return (
    <>
      <motion.nav
        className={[!scrolled && !menuOpen ? 'hero-dark' : '', scrolled ? 'nav-scrolled' : ''].join(' ').trim() || undefined}
        onFocusCapture={() => setTucked(false)}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: tucked && !menuOpen ? -96 : 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: tucked ? 0 : 0.1 }}
        style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: scrolled ? '62px' : '70px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: isMobile ? '0 20px' : isTablet ? '0 32px' : '0 52px',
          zIndex: 100,
          background: menuOpen ? 'var(--bg-dark)' : navBg,
          backdropFilter: (scrolled && isSmall && !menuOpen) ? 'blur(24px) saturate(180%)' : 'none',
          borderBottom: `1px solid ${menuOpen ? 'var(--border)' : borderColor}`,
          transition: 'background 0.5s ease, border-color 0.5s ease, height 0.35s ease',
        }}
      >
        {/* Logo */}
        <a href="#" className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: '10px', zIndex: 101 }}>
          <div style={{
            width: '36px', height: '36px', background: 'var(--accent)',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: 900,
            color: 'var(--on-accent)', flexShrink: 0,
          }}>A</div>
          {!isMobile && (
            <div style={{ lineHeight: 1.1 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 800, color: textColor }}>{content.nav.name}</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '10px', fontWeight: 400, letterSpacing: '0.08em', color: 'var(--accent)', textTransform: 'uppercase' }}>{content.nav.subtitle}</div>
            </div>
          )}
        </a>

        {/* Desktop: Right nav */}
        {!isSmall && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <NavPill links={links} active={active} />
            {content.contact.linkedin && <a href={content.contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" style={{ color: textColor, display: 'inline-flex', alignItems: 'center', padding: '0 6px' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ display: 'block' }}><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg></a>}

            <div className={`nav-more${moreOpen ? ' open' : ''}`} ref={moreRef}>
            <div className="nav-more-items" inert={!moreOpen}><div className="nav-more-inner">
            <div className="nav-tools">
              <button type="button" className="nav-kbd" onClick={() => { askSearch(); setMoreOpen(false); }} aria-label="Search (Ctrl K)" title="Search (Ctrl K)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
              <Magnetic scale={1.15}>
                <motion.button onClick={handleMuteToggle}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  style={{ display: 'flex', background: 'transparent', border: 'none', width: '44px', height: '44px', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: isMuted ? 0.4 : 1, transition: 'opacity 0.2s', color: 'var(--accent)' }}
                >
                  {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </motion.button>
              </Magnetic>

              <Magnetic scale={1.15}>
                <motion.button onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  style={{ display: 'flex', background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', borderRadius: '50%', width: '44px', height: '44px', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--accent)' }}
                >
                  {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                </motion.button>
              </Magnetic>

              <Magnetic scale={1.05}>
                <motion.button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  style={{ display: 'flex', background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', borderRadius: '100px', padding: 0, cursor: 'pointer', overflow: 'hidden' }}
                >
                  {['en', 'ar'].map((l) => (
                    <span key={l} style={{
                      padding: '6px 13px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700,
                      background: lang === l ? 'var(--accent)' : 'transparent',
                      color: lang === l ? 'var(--on-accent)' : 'color-mix(in srgb, var(--accent) 60%, transparent)',
                      transition: 'all 0.25s ease', letterSpacing: '0.04em',
                    }}>{l.toUpperCase()}</span>
                  ))}
                </motion.button>
              </Magnetic>
            </div>

            <AccountLinks compact={window.innerWidth < 1366} />
            </div></div>
            <button type="button" className="nav-more-btn" aria-expanded={moreOpen} aria-label={moreOpen ? 'Close quick tools' : 'Open quick tools: search, sound, theme, language, login'}
              title="Search · Sound · Theme · Language · Login" onClick={() => setMoreOpen((v) => !v)}>
              <SlidersHorizontal size={18} className="ic-open" /><X size={18} className="ic-close" />
            </button>
            </div>

          </div>
        )}

        {/* Mobile/Tablet: right controls + hamburger */}
        {isSmall && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', zIndex: 101 }}>
            {/* Theme toggle */}
            <motion.button onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              whileTap={{ scale: 0.95 }}
              style={{ display: 'flex', background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', borderRadius: '50%', width: '44px', height: '44px', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--accent)' }}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </motion.button>

            {/* Lang toggle */}
            <motion.button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              whileTap={{ scale: 0.95 }}
              style={{ display: 'flex', background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', borderRadius: '100px', padding: 0, cursor: 'pointer', overflow: 'hidden' }}
            >
              {['en', 'ar'].map((l) => (
                <span key={l} style={{
                  padding: '6px 11px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700,
                  background: lang === l ? 'var(--accent)' : 'transparent',
                  color: lang === l ? 'var(--on-accent)' : 'color-mix(in srgb, var(--accent) 60%, transparent)',
                  transition: 'all 0.25s ease',
                }}>{l.toUpperCase()}</span>
              ))}
            </motion.button>

            {/* Hamburger */}
            <motion.button
              onClick={() => setMenuOpen(o => !o)}
              whileTap={{ scale: 0.9 }}
              style={{
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
                alignItems: 'center', gap: '5px',
                background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)',
                borderRadius: '10px', width: '44px', height: '44px',
                cursor: 'pointer', padding: '10px',
              }}
              aria-label="Toggle menu"
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  animate={menuOpen
                    ? i === 0 ? { rotate: 45, y: 7 }
                    : i === 1 ? { opacity: 0, scaleX: 0 }
                    : { rotate: -45, y: -7 }
                    : { rotate: 0, y: 0, opacity: 1, scaleX: 1 }
                  }
                  transition={{ duration: 0.25 }}
                  style={{
                    display: 'block', width: '18px', height: '2px',
                    background: 'var(--accent)', borderRadius: '2px',
                    transformOrigin: 'center',
                  }}
                />
              ))}
            </motion.button>
          </div>
        )}
      </motion.nav>

      {/* Scroll progress + section orientation */}
      <motion.i className="nav-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      {!isSmall && <SectionDots links={links} active={active} />}

      <AnimatePresence>
        {menuOpen && (
          <MobileMenu links={links} active={active} contact={content.contact} lang={lang}
            isMuted={isMuted} onMute={handleMuteToggle} onClose={() => setMenuOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
