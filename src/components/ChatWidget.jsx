import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';

const MAX_LEN = 500;
const COPY = {
  en: { open: 'Chat with Abid', title: 'Chat with Abid', sub: 'Usually replies within a day', hello: 'Hi! 👋 Tell me about your project and send it straight to my WhatsApp or by SMS.',
    name: 'Your name', msg: 'Your message', wa: 'Send on WhatsApp', sms: 'Send by SMS', need: 'Please write a message first.', note: 'Opens WhatsApp or your messages app. Nothing is stored on this site.', close: 'Close chat' },
  ar: { open: 'تحدث مع عابد', title: 'تحدث مع عابد', sub: 'يرد عادةً خلال يوم', hello: 'مرحباً! 👋 أخبرني عن مشروعك وأرسله مباشرةً إلى واتساب أو رسالة نصية.',
    name: 'اسمك', msg: 'رسالتك', wa: 'إرسال عبر واتساب', sms: 'إرسال برسالة نصية', need: 'يرجى كتابة رسالة أولاً.', note: 'يفتح واتساب أو تطبيق الرسائل. لا يتم حفظ أي شيء على هذا الموقع.', close: 'إغلاق المحادثة' },
};

// A chat bubble that hands the visitor's message to WhatsApp or SMS, pre-filled, using the phone
// number from the Contact settings. Nothing is sent to or stored on a server.
export default function ChatWidget() {
  const content = useLocale();
  const { lang } = useLanguage();
  const t = COPY[lang] || COPY.en;
  const phone = (content?.contact?.phone || '').replace(/[^\d+]/g, '');
  const digits = phone.replace(/\D/g, '');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const areaRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const timer = setTimeout(() => areaRef.current?.focus(), 250);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(timer); };
  }, [open]);

  if (digits.length < 8) return null;

  const text = () => `${name.trim() ? `Hi Abid, I'm ${name.trim()}. ` : 'Hi Abid, '}${msg.trim()}`.slice(0, MAX_LEN + 80);
  const send = (kind) => {
    if (!msg.trim()) { setError(t.need); areaRef.current?.focus(); return; }
    setError('');
    const body = encodeURIComponent(text());
    const url = kind === 'wa' ? `https://wa.me/${digits}?text=${body}` : `sms:${phone.startsWith('+') ? phone : `+${digits}`}?&body=${body}`;
    if (kind === 'wa') window.open(url, '_blank', 'noopener,noreferrer'); else window.location.assign(url);
  };

  return (
    <>
      <button type="button" className={`chat-fab${open ? ' open' : ''}`} onClick={() => setOpen((v) => !v)} aria-label={open ? t.close : t.open} aria-expanded={open} aria-controls="chat-panel">
        <svg viewBox="0 0 24 24" aria-hidden="true">{open
          ? <path d="M6 6l12 12M18 6L6 18" />
          : <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />}</svg>
      </button>
      <section id="chat-panel" className={`chat-panel${open ? ' open' : ''}`} role="dialog" aria-label={t.title} aria-hidden={!open} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <header><strong>{t.title}</strong><small>{t.sub}</small></header>
        <div className="chat-body">
          <p className="chat-bubble">{t.hello}</p>
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder={t.name} aria-label={t.name} autoComplete="name" tabIndex={open ? 0 : -1} />
          <textarea ref={areaRef} value={msg} onChange={(e) => { setMsg(e.target.value.slice(0, MAX_LEN)); setError(''); }} placeholder={t.msg} aria-label={t.msg} rows={4} tabIndex={open ? 0 : -1} />
          <div className="chat-meta" role="status">{error ? <span className="chat-error">{error}</span> : <span>{msg.length}/{MAX_LEN}</span>}</div>
          <div className="chat-actions">
            <button type="button" className="chat-wa" onClick={() => send('wa')} tabIndex={open ? 0 : -1}>{t.wa}</button>
            <button type="button" className="chat-sms" onClick={() => send('sms')} tabIndex={open ? 0 : -1}>{t.sms}</button>
          </div>
          <p className="chat-note">{t.note}</p>
        </div>
      </section>
    </>
  );
}
