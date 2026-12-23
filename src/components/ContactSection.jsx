import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import { useBreakpoint } from '../hooks/useBreakpoint';
import Rich from './Rich';
import ContactIcon from './ContactIcon';
import { deliver } from '../data/delivery';
import { BASE } from '../data/siteState';

const companies = [
  { name: 'Kulud Pharmacy', logo: 'kulud.png' },
  { name: 'Atlantis Tech', logo: 'atlantis.png' },
  { name: 'Khuld Builders' },
  { name: 'RAMC Events' },
  { name: 'Halfur Tech' },
  { name: 'Capital Smart City', logo: 'smartcity.png' },
  { name: 'IMC Qatar', logo: 'imc.png' },
  { name: 'Tri Link Wireless' },
  { name: 'Bfare Australia', logo: 'bfare.png' },
];

export default function ContactSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-5% 0px' });
  const [form, setForm] = useState({ name: '', email: '', project: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [trap, setTrap] = useState('');
  const content = useLocale();
  const { lang } = useLanguage();
  const { isMobile, isTablet } = useBreakpoint();
  const c = content.contact;
  const bookingUrl = /^https:\/\//i.test(c.bookingUrl || '') ? c.bookingUrl.trim() : '';
  const t = content.text;

  const submit = async e => {
    e.preventDefault();
    // Bots fill every field, including the hidden one.
    if (trap || status === 'sending') return;
    setStatus('sending');
    try {
      setStatus(await deliver(c, form, url => { window.location.href = url; }));
    } catch {
      setStatus('failed');
    }
  };

  const pad = isMobile ? '56px 20px' : isTablet ? '64px 40px' : '80px 80px';

  const inputStyle = {
    width: '100%', background: 'transparent',
    border: 'none', borderBottom: '1px solid var(--border)',
    padding: '18px 0',
    fontFamily: 'var(--font-body)', fontSize: '15px',
    color: 'var(--text-light)', outline: 'none',
    transition: 'border-color 0.3s ease',
  };

  return (
    <section id="contact" ref={ref} style={{
      background: 'var(--bg-mid)', padding: pad,
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Company ticker */}
      <div style={{
        overflow: 'hidden', marginBottom: isMobile ? '40px' : '56px',
        borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
        padding: '18px 0',
      }}>
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
          style={{ display: 'flex', gap: '60px', width: 'max-content' }}
        >
          {[...companies, ...companies].map((comp, i) => (
            <span key={i} style={{
              display: 'inline-flex', alignItems: 'center',
              fontFamily: 'var(--font-display)', fontWeight: 800,
              fontSize: isMobile ? '14px' : '16px',
              letterSpacing: '0.01em', color: 'var(--text-muted)', whiteSpace: 'nowrap',
            }}>
              {comp.logo
                ? <img src={`${BASE}logos/${comp.logo}`} alt={comp.name} className="client-logo" loading="lazy" />
                : comp.name}
              <span style={{ color: 'var(--accent)', fontSize: '12px', marginLeft: '24px' }}>✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="section-label">{t.contactLabel}</p>

          {/* 2-col on desktop, 1-col on mobile/tablet */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr' : '1fr 1fr',
            gap: isMobile ? '40px' : isTablet ? '48px' : '80px',
            alignItems: 'start',
          }}>

            {/* Left */}
            <div>
              <h2 style={{
                fontFamily: 'var(--font-display)', fontWeight: 900,
                fontSize: isMobile ? 'clamp(40px, 12vw, 72px)' : 'clamp(44px, 6vw, 86px)',
                lineHeight: 0.95, letterSpacing: '-0.04em', color: 'var(--text-light)',
                marginBottom: '36px',
              }}>
                <Rich text={t.contactHeading} mark={{ color: 'var(--accent)' }} />
          </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '16px', lineHeight: 1.8, color: 'var(--text-muted)', marginBottom: '48px', maxWidth: '380px' }}>
                {c.subtext}
              </p>

              {bookingUrl && (
                <motion.a href={bookingUrl} target="_blank" rel="noopener noreferrer"
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '10px', minHeight: '48px', padding: '0 26px',
                    marginBottom: '36px', borderRadius: '100px', background: 'var(--accent)', color: 'var(--bg-dark)',
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '13px', letterSpacing: '0.04em',
                  }}
                >📅 {lang === 'ar' ? 'احجز مكالمة' : 'Book a call'} ↗</motion.a>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
                {[
                  { icon: 'email', label: t.emailLabel,     value: c.email,            href: `mailto:${c.email}` },
                  { icon: 'phone', label: t.phoneLabel,           value: c.phone,            href: `tel:${c.phone?.replace(/\s/g, '')}` },
                  { icon: 'portfolio', label: t.portfolioLabel,   value: 'behance.net/asaif', href: c.behance },
                  { icon: 'location', label: t.locationLabel,        value: c.location,         href: null },
                ].map(({ icon, label, value, href }) => (
                  <div key={label} style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', color: 'var(--accent)' }}><ContactIcon name={icon} /></span>
                    <span style={{
                      fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 700,
                      letterSpacing: '0.18em', color: 'var(--accent)', textTransform: 'uppercase',
                      minWidth: '72px',
                    }}>{label}</span>
                    {href ? (
                      <a href={href} target={href.startsWith('http') ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: 'var(--text-light)', textDecoration: 'none', borderBottom: '1px solid var(--border)', transition: 'border-color 0.3s ease, color 0.3s ease' }}
                        onMouseEnter={e => { e.target.style.borderBottomColor = 'var(--accent)'; e.target.style.color = 'var(--accent)'; }}
                        onMouseLeave={e => { e.target.style.borderBottomColor = 'var(--border)'; e.target.style.color = 'var(--text-light)'; }}
                      >{value}</a>
                    ) : (
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: 'var(--text-light)' }}>{value}</span>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Behance', href: c.behance },
                  { label: 'LinkedIn', href: c.linkedin },
                  { label: 'Facebook', href: c.facebook },
                  { label: 'YouTube', href: c.youtube },
                  { label: 'Email', href: `mailto:${c.email}` },
                ].filter(({ href }) => href).map(({ label, href }) => (
                  <motion.a key={label} href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05, borderColor: 'var(--accent)', color: 'var(--accent)' }}
                    style={{
                      fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 700,
                      letterSpacing: '0.06em', color: 'var(--text-light)',
                      border: '1px solid var(--border-h)', padding: '10px 20px', borderRadius: '100px',
                      transition: 'all 0.3s ease', display: 'inline-flex', alignItems: 'center', gap: '8px',
                      minHeight: '44px',
                    }}
                  ><ContactIcon name={label.toLowerCase()} />{label} ↗</motion.a>
                ))}
              </div>
            </div>

            {/* Right: Form */}
            <div>
              {status === 'sent' || status === 'mailto' ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  style={{ border: '1px solid var(--accent)', borderRadius: '12px', padding: isMobile ? '48px 28px' : '64px 48px', textAlign: 'center' }}
                >
                  <div style={{ fontSize: '40px', marginBottom: '20px' }}>✦</div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '28px', letterSpacing: '-0.03em', color: 'var(--text-light)', marginBottom: '12px' }}>{status === 'sent' ? t.formSentTitle : t.formOpenedTitle}</h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: 'var(--text-muted)' }}>{status === 'sent' ? t.formSentText : t.formOpenedText}</p>
                </motion.div>
              ) : (
                <form onSubmit={submit}
                  style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
                >
                  {[
                    { key: 'name',    label: t.formName,    type: 'text',  placeholder: t.formNameHint },
                    { key: 'email',   label: t.emailLabel, type: 'email', placeholder: 'your@email.com' },
                    { key: 'project', label: t.formProject, type: 'text', placeholder: t.formProjectHint },
                  ].map(({ key, label, type, placeholder }) => (
                    <div key={key} style={{ marginBottom: '8px' }}>
                      <label style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.18em', color: 'var(--accent)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>{label}</label>
                      <input type={type} required placeholder={placeholder}
                        value={form[key]}
                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                        style={inputStyle}
                        onFocus={e => e.target.style.borderBottomColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderBottomColor = 'var(--border)'}
                      />
                    </div>
                  ))}

                  <div style={{ marginTop: '8px' }}>
                    <label style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.18em', color: 'var(--accent)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                      {t.formMessage}
                    </label>
                    <textarea required
                      placeholder={t.formMessageHint}
                      rows={4} value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      style={{ ...inputStyle, resize: 'none', lineHeight: 1.7 }}
                      onFocus={e => e.target.style.borderBottomColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderBottomColor = 'var(--border)'}
                    />
                  </div>

                  <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap}
                    onChange={e => setTrap(e.target.value)} style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }} />

                  {status === 'failed' && (
                    <p role="alert" style={{ marginTop: '16px', fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--text-light)' }}>
                      {t.formFailed} <a href={`mailto:${c.email}`} style={{ color: 'var(--accent)' }}>{c.email}</a>
                    </p>
                  )}

                  <motion.button type="submit" disabled={status === 'sending'}
                    whileHover={{ scale: 1.03, background: 'var(--accent)' }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      marginTop: '36px',
                      alignSelf: isMobile ? 'stretch' : 'flex-start',
                      background: 'var(--accent)', color: 'var(--on-accent)',
                      border: 'none', padding: '18px 44px',
                      fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700,
                      letterSpacing: '0.02em', cursor: 'pointer', borderRadius: '100px',
                      transition: 'background 0.3s ease',
                      textAlign: 'center',
                    }}
                  >{status === 'sending' ? t.formSending : t.formSend}</motion.button>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
