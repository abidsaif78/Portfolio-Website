import Recommendations from './Recommendations';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useLanguage } from '../hooks/useLanguage';
import { useBreakpoint } from '../hooks/useBreakpoint';
import Rich from './Rich';
import { useLocale } from '../hooks/useLocale';

import { useAdmin } from '../hooks/useAdmin';

/* ── Google Stars ─────────────────────────────────────────────── */
function Stars({ count = 5 }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="14" height="14" viewBox="0 0 24 24"
          fill={i < count ? '#FBBC05' : 'rgba(var(--text-rgb),0.15)'}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

/* ── Google G Logo ───────────────────────────────────────────── */
function GoogleLogo({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

/* ── Single Review Card ──────────────────────────────────────── */
function ReviewCard({ review, cardWidth = 360 }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '20px',
      padding: '28px 30px',
      width: `${cardWidth}px`,
      minWidth: `${cardWidth}px`,
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      position: 'relative',
      transition: 'border-color 0.3s, transform 0.3s',
      flexShrink: 0,
    }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--accent) 35%, transparent)';
        e.currentTarget.style.transform = 'translateY(-4px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Avatar */}
          <div style={{
            width: '44px', height: '44px', borderRadius: '50%',
            background: review.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 700,
            fontSize: '15px', color: '#fff', flexShrink: 0,
          }}>
            {review.avatar}
          </div>
          <div>
            <p style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: '14px', color: 'var(--text-light)', lineHeight: 1.2,
            }}>{review.name}</p>
            <p style={{
              fontFamily: 'var(--font-body)', fontSize: '11px',
              color: 'var(--text-muted)', marginTop: '2px',
            }}>{review.role}</p>
          </div>
        </div>
        {/* Google logo badge */}
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%',
          background: 'var(--bg-mid)',
          border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <GoogleLogo size={16} />
        </div>
      </div>

      {/* Stars + date */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Stars count={review.rating} />
        <span style={{
          fontFamily: 'var(--font-body)', fontSize: '11px',
          color: 'var(--text-muted)',
        }}>{review.date}</span>
      </div>

      {/* Review text */}
      <p style={{
        fontFamily: 'var(--font-body)', fontSize: '14px',
        lineHeight: 1.75, color: 'rgba(var(--text-rgb),0.68)',
        display: '-webkit-box',
        WebkitLineClamp: 4,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>{review.text}</p>

      {/* Subtle quote decoration */}
      <div style={{
        position: 'absolute', top: '22px', right: '58px',
        fontFamily: 'var(--font-serif)', fontSize: '72px',
        color: 'color-mix(in srgb, var(--accent) 6%, transparent)',
        lineHeight: 1, pointerEvents: 'none', userSelect: 'none',
      }}>"</div>
    </div>
  );
}

/* ── Marquee Track ───────────────────────────────────────────── */
function MarqueeTrack({ reviews, cardWidth = 360 }) {
  // Duplicate for seamless loop
  const doubled = reviews;
  const gap = 24;

  return (
    <div style={{ overflowX: 'auto', width: '100%', scrollbarWidth: 'thin', paddingBottom: 8 }}>
      <motion.div
        style={{
          display: 'flex',
          gap: `${gap}px`,
          width: 'max-content',
        }}
      >
        {doubled.map((review, i) => (
          <ReviewCard key={`${review.id}-${i}`} review={review} cardWidth={cardWidth} />
        ))}
      </motion.div>
    </div>
  );
}

/* ── Summary Bar (Google rating badge) ──────────────────────── */
function RatingSummary() {
  const summary = useLocale().text.reviewsSummary;
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '20px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '100px',
      padding: '14px 28px',
    }}>
      <GoogleLogo size={22} />
      <div style={{ width: '1px', height: '28px', background: 'var(--border)' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontWeight: 900,
            fontSize: '22px', color: 'var(--text-light)', letterSpacing: '-0.03em',
          }}>5.0</span>
          <Stars count={5} />
        </div>
        <span style={{
          fontFamily: 'var(--font-body)', fontSize: '11px',
          color: 'var(--text-muted)',
        }}>
          {summary}
        </span>
      </div>
    </div>
  );
}

// The generated sample reviews and the "Google reviews" badge stay off: only real LinkedIn
// recommendations are shown (see src/data/recommendations.js).
const SHOW_GENERATED_REVIEWS = false;
const HEAD = {
  en: { label: '— Recommendations', heading: 'What colleagues\nsay *about me.*' },
  ar: { label: '— التوصيات', heading: 'ماذا يقول\nزملائي *عني.*' },
};

/* ── Main Section ────────────────────────────────────────────── */
export default function TestimonialsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const { lang } = useLanguage();
  const { isMobile, isTablet } = useBreakpoint();

  const allReviews = useAdmin().reviews;
  const reviews = lang === 'ar' ? allReviews.ar : allReviews.en;
  const mid = Math.ceil(reviews.length / 2);
  const row1 = reviews.slice(0, mid);
  const row2 = reviews.slice(mid);

  const sidePad = isMobile ? '20px' : isTablet ? '40px' : '80px';
  const cardWidth = isMobile ? 290 : 360;

  return (
    <section
      id="testimonials"
      ref={ref}
      style={{
        background: 'var(--bg-mid)',
        padding: '160px 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ghost watermark */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        fontFamily: 'var(--font-display)', fontSize: 'clamp(120px, 22vw, 320px)',
        fontWeight: 900, letterSpacing: '-0.06em',
        color: 'rgba(242,237,232,0.018)',
        whiteSpace: 'nowrap', pointerEvents: 'none', userSelect: 'none', lineHeight: 1,
      }}>REVIEWS</div>

      {/* Header */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: `0 ${sidePad}`, position: 'relative', zIndex: 1 }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '72px' }}
        >
          <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'flex-end', justifyContent: 'space-between', flexDirection: isMobile ? 'column' : 'row', flexWrap: 'wrap', gap: '32px' }}>
            <div>
              <p className="section-label">
                {(HEAD[lang] || HEAD.en).label}
              </p>
              <h2 style={{
                fontFamily: 'var(--font-display)', fontWeight: 900,
                fontSize: isMobile ? 'clamp(36px, 10vw, 60px)' : 'clamp(42px, 6vw, 86px)',
                lineHeight: 1.0, letterSpacing: '-0.04em',
                color: 'var(--text-light)',
              }}>
                <Rich text={(HEAD[lang] || HEAD.en).heading} mark={{ color: 'var(--accent)' }} />
              </h2>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            >
              {SHOW_GENERATED_REVIEWS && <RatingSummary />}
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div style={{ '--rec-pad': sidePad }}><Recommendations /></div>

      {/* Marquee rows */}
      {SHOW_GENERATED_REVIEWS && <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
        style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative', zIndex: 1 }}
      >
        {/* Gradient masks left/right */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none',
          background: `linear-gradient(to right, var(--bg-mid) 0%, transparent ${isMobile ? '5%' : '8%'}, transparent ${isMobile ? '95%' : '92%'}, var(--bg-mid) 100%)`,
        }} />

        <div style={{ paddingLeft: sidePad }}>
          <MarqueeTrack reviews={row1} direction={1} speed={32} cardWidth={cardWidth} />
        </div>
        {!isMobile && (
          <div style={{ paddingLeft: sidePad }}>
            <MarqueeTrack reviews={row2} direction={-1} speed={28} cardWidth={cardWidth} />
          </div>
        )}
      </motion.div>}
    </section>
  );
}
