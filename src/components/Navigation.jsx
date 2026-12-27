import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Volume2, VolumeX, Menu, X } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { useAdmin } from '../hooks/useAdmin';
import AccountLinks from './AccountLinks';
import { useLanguage } from '../hooks/useLanguage';
import { useBreakpoint } from '../hooks/useBreakpoint';
import Magnetic from './Magnetic';
import '../nav.css';
import SectionDots from './SectionDots';
import MobileMenu from './MobileMenu';
import { useActiveSection } from '../hooks/useActiveSection';
import { DECK_ON } from '../hooks/deck';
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
    if (!DECK_ON) return undefined;
    const onDeck = (e) => { setScrolled(e.detail.id !== 'hero'); setMoreOpen(false); };
    window.addEventListener('deck-change', onDeck);
    return () => window.removeEventListener('deck-change', onDeck);
  }, []);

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

  const navBg       = (scrolled && (isSmall || DECK_ON)) ? 'rgba(var(--bg-dark-rgb),0.96)' : 'transparent';
  const borderColor = (scrolled && (isSmall || DECK_ON)) ? 'var(--border-h)' : 'transparent';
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
          backdropFilter: (scrolled && (isSmall || DECK_ON) && !menuOpen) ? 'blur(24px) saturate(180%)' : 'none',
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

        {/* Desktop: the main sections stay one click away beside the round menu button */}
        {!isSmall && (
          <ul className="nav-inline" aria-label="Sections">
            {links.filter((l) => l.href.startsWith('#')).map(({ label, href }) => (
              <li key={href}><a href={href} data-active={href === `#${active}` ? 'true' : undefined}>{label}</a></li>
            ))}
          </ul>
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
              style={{ display: 'flex', background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', borderRadius: '100px', padding: '2px', cursor: 'pointer', overflow: 'hidden' }}
            >
              {['en', 'ar'].map((l) => (
                <span key={l} style={{
                  padding: '5px 11px', borderRadius: '100px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700,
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

      {/* Desktop: one round button that stays on screen and holds every link and tool */}
      {!isSmall && (
        <div className={`nav-menu${moreOpen ? ' open' : ''}`} ref={moreRef}>
          <button type="button" className="nav-more-btn" aria-expanded={moreOpen} aria-controls="nav-pop" aria-label={moreOpen ? 'Close menu' : 'Open menu'}
            title="Menu" onClick={() => setMoreOpen((v) => !v)}>
            <Menu size={19} className="ic-open" /><X size={19} className="ic-close" />
          </button>
          <div className="nav-pop" id="nav-pop" inert={!moreOpen}>
            <ul className="nav-pop-links">
              {links.filter((l) => l.href !== '#contact').map(({ label, href, download }) => (
                <li key={label}><a href={href} download={download} data-active={href === `#${active}` ? 'true' : undefined} onClick={() => setMoreOpen(false)}>{label}</a></li>
              ))}
            </ul>
            {!hidden.includes('#contact') && <a className="nav-pop-cta" href="#contact" onClick={() => setMoreOpen(false)}>{t.heroContact || t.navContact}</a>}
            <div className="nav-tools">
              <button type="button" className="nav-kbd" onClick={() => { askSearch(); setMoreOpen(false); }} aria-label="Search (Ctrl K)" title="Search (Ctrl K)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
              {content.contact.linkedin && (
                <a className="nav-kbd" href={content.contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3.5" /><path d="M8 11v5M8 7.9h.01M12 16v-5" /><path d="M12 13.2a2.2 2.2 0 0 1 4.4 0V16" /></svg>
                </a>
              )}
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
                  style={{ display: 'flex', background: 'color-mix(in srgb, var(--accent) 8%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', borderRadius: '100px', padding: '3px', gap: '2px', cursor: 'pointer', overflow: 'hidden' }}
                >
                  {['en', 'ar'].map((l) => (
                    <span key={l} style={{
                      padding: '5px 12px', borderRadius: '100px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700,
                      background: lang === l ? 'var(--accent)' : 'transparent',
                      color: lang === l ? 'var(--on-accent)' : 'color-mix(in srgb, var(--accent) 60%, transparent)',
                      transition: 'all 0.25s ease', letterSpacing: '0.04em',
                    }}>{l.toUpperCase()}</span>
                  ))}
                </motion.button>
              </Magnetic>
            </div>

            <AccountLinks compact={false} />
          </div>
        </div>
      )}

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
