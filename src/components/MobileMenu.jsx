import { motion, useDragControls } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import AccountLinks from './AccountLinks';

const COPY = {
  en: { email: 'Email', wa: 'WhatsApp', behance: 'Behance', hint: 'Swipe down to close' },
  ar: { email: 'البريد', wa: 'واتساب', behance: 'بيهانس', hint: 'اسحب للأسفل للإغلاق' },
};

// Full-screen phone/tablet menu: big numbered links, quick contact buttons, swipe down to close.
export default function MobileMenu({ links, active, contact, lang, isMuted, onMute, onClose }) {
  const t = COPY[lang] || COPY.en;
  const drag = useDragControls();
  const digits = String(contact.phone || '').replace(/\D/g, '');
  const quick = [
    contact.email && { label: t.email, href: `mailto:${contact.email}` },
    digits && { label: t.wa, href: `https://wa.me/${digits}`, ext: true },
    contact.behance && { label: t.behance, href: contact.behance, ext: true },
  ].filter(Boolean);

  return (
    <motion.div
      className="mobile-menu"
      initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.5 }}
      onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 600) onClose(); }}
      role="dialog" aria-modal="true" aria-label="Menu"
    >
      <div className="mobile-menu-grab" onPointerDown={(e) => drag.start(e)} aria-hidden="true"><i /><small>{t.hint}</small></div>
      <nav>
        {links.map(({ label, href, download }, i) => (
          <motion.a key={label} href={href} download={download} onClick={onClose}
            data-active={href === `#${active}` ? 'true' : undefined}
            initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.07, duration: 0.4 }}>
            <span>{String(i + 1).padStart(2, '0')}</span>{label}
          </motion.a>
        ))}
      </nav>
      <motion.div className="mobile-menu-foot" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.45 }}>
        <div className="mobile-menu-quick">
          {quick.map(({ label, href, ext }) => (
            <a key={label} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} onClick={onClose}>{label}</a>
          ))}
        </div>
        <div className="mobile-menu-row">
          <AccountLinks onNavigate={onClose} />
          <button type="button" onClick={onMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
