import OrgLogo from './OrgLogo';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { GraduationCap, Wrench, Award, Layers, ChevronDown } from 'lucide-react';
import { useBreakpoint } from '../hooks/useBreakpoint';
import Rich from './Rich';
import './Skills.css';
import SoftwareIcon from './SoftwareIcon';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import { parseRows } from '../data/siteModel';

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp  = { hidden: { y: 40, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { duration: 0.8, ease: [0.16,1,0.3,1] } } };

export default function AboutSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yParallax = useTransform(scrollYProgress, [0, 1], ['-15%', '15%']);

  const { isMobile, isTablet } = useBreakpoint();
  const t = useLocale().text;
  const { lang } = useLanguage();
  const stats = parseRows(t.stats, ['value', 'label']);
  // One group per line: "name | skill, skill". Arabic commas work too.
  const skillGroups = parseRows(t.skills, ['group', 'items'])
    .map(({ group, items }) => ({ group, items: items.split(/[,،]/).map(x => x.trim()).filter(Boolean) }));
  const tools = parseRows(t.software, ['icon', 'name']);
  const aiTools = parseRows(t.aiTools, ['icon', 'name']);
  const certs = parseRows(t.certs, ['year', 'title', 'org', 'url']);

  const pad = isMobile ? '56px 20px' : isTablet ? '64px 40px' : '80px 80px';

  return (
    <section id="about" ref={ref} style={{
      background: 'var(--bg-mid)', padding: pad,
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Ghost watermark */}
      <motion.div style={{
        position: 'absolute', top: '20%', left: '-2%', y: yParallax,
        fontFamily: 'var(--font-display)', fontSize: 'clamp(100px, 22vw, 400px)',
        fontWeight: 900, letterSpacing: '-0.06em',
        color: 'rgba(var(--text-rgb),0.015)',
        whiteSpace: 'nowrap', pointerEvents: 'none', userSelect: 'none', lineHeight: 1, zIndex: 0,
      }}>ABOUT</motion.div>

      {/* Vertical rule — hidden on mobile */}
      {!isMobile && (
        <div style={{
          position: 'absolute', left: isTablet ? '40px' : '80px', top: 0, bottom: 0,
          width: '1px', background: 'var(--border)', pointerEvents: 'none',
        }} />
      )}

      <motion.div
        variants={stagger} initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}
      >
        <motion.p variants={fadeUp} className="section-label">{t.aboutLabel}</motion.p>

        {/* Two-column top → single column on mobile */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          gap: isMobile ? '40px' : '80px',
          alignItems: 'start', marginBottom: isMobile ? '36px' : '48px',
        }}>
          <motion.h2 variants={fadeUp} style={{
            fontFamily: 'var(--font-display)', fontWeight: 900,
            fontSize: isMobile ? 'clamp(32px, 9vw, 52px)' : 'clamp(36px, 4.5vw, 68px)',
            lineHeight: 1.05, letterSpacing: '-0.035em', color: 'var(--text-light)',
          }}>
            <Rich text={t.aboutHeading} outlineFill="var(--bg-mid)" mark={{ WebkitTextStroke: '1.5px var(--text-light)', color: 'transparent' }} />
          </motion.h2>

          <motion.div variants={fadeUp} style={{ paddingTop: '6px' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: isMobile ? '15px' : '17px', lineHeight: 1.85, color: 'var(--text-muted)', marginBottom: '24px' }}><Rich text={t.aboutFirst} as="strong" mark={{ color: 'var(--text-light)', fontWeight: 600 }} /></p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: isMobile ? '15px' : '17px', lineHeight: 1.85, color: 'var(--text-muted)', marginBottom: '36px' }}><Rich text={t.aboutSecond} as="strong" mark={{ color: 'var(--text-light)', fontWeight: 600 }} /></p>
            

            <div style={{ padding: '20px 24px', borderRadius: '10px', border: '1px solid var(--border)', background: 'color-mix(in srgb, var(--accent) 6%, transparent)', marginBottom: '28px' }}>
              <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '8px' }}><GraduationCap size={14} /> {t.educationTitle}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 700, color: 'var(--text-light)', marginBottom: '4px' }}>{t.degree}</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-muted)' }}>{t.school}</p>
            </div>

          </motion.div>
        </div>

        {/* Stats */}
        {stats.length > 0 && <motion.div variants={fadeUp} style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
          marginBottom: isMobile ? '36px' : '48px',
        }}>
          {stats.map(({ value, label }, i) => (
            <div key={label} style={{
              padding: isMobile ? '32px 20px' : '48px 32px',
              borderRight: isMobile
                ? (i % 2 === 0 ? '1px solid var(--border)' : 'none')
                : (i < 3 ? '1px solid var(--border)' : 'none'),
              borderBottom: isMobile && i < 2 ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: isMobile ? 'clamp(36px, 10vw, 56px)' : 'clamp(44px, 5.5vw, 76px)', fontWeight: 900, color: 'var(--accent)', lineHeight: 1, letterSpacing: '-0.04em', marginBottom: '10px' }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </motion.div>}

        {/* Skills */}
        {skillGroups.length > 0 && (
        <motion.div variants={fadeUp} style={{ marginBottom: '48px' }}>
          <p style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '28px' }}><Layers size={14} /> {t.skillsTitle}</p>
          <div className="skill-groups">
            {skillGroups.map(({ group, items }) => (
              <details key={group} className="skill-group">
                <summary><h3>{group}</h3><ChevronDown size={18} aria-hidden="true" /></summary>
                <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
              </details>
            ))}
          </div>
        </motion.div>
        )}

        {/* Tools */}
        <motion.div variants={fadeUp}>
          <p style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '28px' }}><Wrench size={14} /> {t.softwareTitle}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '40px' }}>
            {tools.map(({ name, icon }) => (
              <motion.div key={name} className="tool-chip" whileHover={{ y: -4, borderColor: 'var(--accent)' }}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 22px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg-card)', cursor: 'default', transition: 'border-color 0.3s ease' }}>
                <SoftwareIcon name={name} fallback={icon} />
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 700, color: 'var(--text-light)', letterSpacing: '-0.01em' }}>{name}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* AI workflow */}
        {aiTools.length > 0 && (
        <motion.div variants={fadeUp}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.7, color: 'var(--text-muted)', maxWidth: '60ch', marginBottom: '48px' }}>{t.aiNote} <span style={{ color: 'var(--text-light)' }}>{aiTools.slice(0, 3).map(x => x.name).join(', ')}.</span></p>
        </motion.div>
        )}

        {/* Certifications */}
        <motion.div variants={fadeUp}>
          <p style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '28px' }}><Award size={14} /> {t.certsTitle}</p>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '16px' }}>
            {certs.map((c, i) => (
              <motion.div key={i} whileHover={{ borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)' }}
                style={{ padding: '24px 28px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg-card)', transition: 'border-color 0.3s ease' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: '10px' }}>{c.year}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700, color: 'var(--text-light)', marginBottom: '6px', lineHeight: 1.3 }}>{c.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}><OrgLogo org={c.org} /><span>{c.org}</span></div>
                {/^https:\/\/(www\.)?coursera\.org\//.test(c.url) && (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: '12px', fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 800, color: 'var(--accent)', textDecoration: 'none', borderBottom: '1px solid color-mix(in srgb, var(--accent) 50%, transparent)' }}>{lang === 'ar' ? 'تحقق من الشهادة ↗' : 'Verify certificate ↗'}</a>
                )}
              </motion.div>
            ))}
          </div>
          <a href="https://www.linkedin.com/in/abid-saif-2137b5156/details/certifications/" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: '20px', fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 800, color: 'var(--accent)', textDecoration: 'none', borderBottom: '1px solid color-mix(in srgb, var(--accent) 50%, transparent)' }}>{lang === 'ar' ? 'تحقق من كل الشهادات على لينكدإن ↗' : 'Verify all certificates on LinkedIn ↗'}</a>
        </motion.div>
      </motion.div>
    </section>
  );
}
