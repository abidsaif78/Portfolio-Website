import { useEffect, useMemo, useRef, useState } from 'react';
import { useAdmin } from '../hooks/useAdmin';
import { useLanguage } from '../hooks/useLanguage';
import { answer, chipQuery, makeContext } from '../data/chatbot';
import { search, openRef } from '../utils/semantic';

const MAX_LEN = 300;
const GROUNDED_MIN = 0.36;

// When no rule matches an English question, quote the closest line of the portfolio (and link to it)
// instead of guessing. Below the threshold it keeps the honest "I'll answer that personally" reply.
async function grounded(q, base, content) {
  if (base.matched || /[\u0600-\u06FF]/.test(q)) return base;
  try {
    const [top] = await search(q, content, { limit: 1 });
    if (!top || top.score < GROUNDED_MIN) return base;
    return { ...base, text: `Here’s what my portfolio says: “${top.quote}” (${top.ref.title})`, source: top.ref, chips: ['See my work', 'Contact'] };
  } catch { return base; }
}
const COPY = {
  en: { open: 'Chat with Abid', title: 'Chat with Abid', online: 'Online now', sub: 'Instant replies · or message me directly', hello: 'Hi, I’m Abid 👋 Ask me about my services, pricing, timelines, experience or past work. For anything else, send it straight to my WhatsApp.',
    chips: ['Services', 'Pricing', 'See my work', 'Contact'], placeholder: 'Type your question…', send: 'Send', wa: 'Send on WhatsApp', sms: 'Send by SMS', empty: 'Write a question first, then send it to me.',
    note: 'Instant replies are automatic. For a personal reply, message me on WhatsApp or SMS. Nothing is stored on this site.', close: 'Close chat', typing: 'Abid is typing', intro: 'Hi Abid,', asked: 'My questions:' },
  ar: { open: 'تحدث مع عابد', title: 'تحدث مع عابد', online: 'متصل الآن', sub: 'ردود فورية · أو راسلني مباشرةً', hello: 'مرحباً، أنا عابد 👋 اسألني عن خدماتي، الأسعار، المدة، الخبرة أو أعمالي السابقة. ولأي شيء آخر أرسله مباشرةً إلى واتساب.',
    chips: ['الخدمات', 'الأسعار', 'الأعمال', 'التواصل'], placeholder: 'اكتب سؤالك…', send: 'إرسال', wa: 'إرسال عبر واتساب', sms: 'إرسال برسالة نصية', empty: 'اكتب سؤالاً أولاً ثم أرسله إليّ.',
    note: 'الردود الفورية تلقائية. للرد الشخصي راسلني عبر واتساب أو رسالة نصية. لا يُحفظ شيء على هذا الموقع.', close: 'إغلاق المحادثة', typing: 'عابد يكتب', intro: 'مرحباً عابد،', asked: 'أسئلتي:' },
};

// WhatsApp-style delivery marks: one tick = sent, two = delivered, two blue = read.
function Ticks({ status }) {
  const label = { sent: 'Sent', delivered: 'Delivered', read: 'Read' }[status];
  return (
    <svg className={`chat-ticks ${status}`} viewBox="0 0 18 11" role="img" aria-label={label}>
      <path d="M1 5.8l3.2 3.2L10 1.6" />
      {status !== 'sent' && <path d="M7 8.6l.4.4L13.4 1.6" />}
    </svg>
  );
}

// A chat bubble with instant, rule-based answers built from the site's own content, plus hand-off to
// WhatsApp or SMS (pre-filled with what the visitor asked). Nothing is sent to or stored on a server.
export default function ChatWidget() {
  const { content, arContent } = useAdmin();
  const { lang } = useLanguage();
  const t = COPY[lang] || COPY.en;
  const ctx = useMemo(() => makeContext(content, arContent), [content, arContent]);
  const phone = (ctx.c.phone || '').replace(/[^\d+]/g, '');
  const digits = phone.replace(/\D/g, '');
  const [open, setOpen] = useState(false);
  const [thread, setThread] = useState([]);       // { from: 'me' | 'bot', text, chips? }
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const timer = useRef(0);
  const nextId = useRef(1);
  const clock = () => new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  const mark = (id, status) => setThread((th) => th.map((m) => (m.id === id ? { ...m, status } : m)));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const focus = setTimeout(() => inputRef.current?.focus(), 250);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(focus); };
  }, [open]);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [thread, busy, open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (digits.length < 8) return null;

  const ask = (raw) => {
    const q = raw.trim().slice(0, MAX_LEN);
    if (!q || busy) { if (!q) setError(t.empty); return; }
    setError(''); setDraft('');
    const id = nextId.current++;
    setThread((th) => [...th, { id, from: 'me', text: q, status: 'sent', time: clock() }]);
    setBusy(true); setTyping(false);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const replyPromise = grounded(q, answer(q, ctx), content);
    // A short pause (message "seen"), then "Abid is typing…" for a time that grows with the reply length.
    const pause = reduce ? 0 : 600;
    if (reduce) mark(id, 'read'); else setTimeout(() => mark(id, 'delivered'), 250);
    // Total wait from send to reply: about 6 seconds (0.6s pause + 5.4s typing).
    const typingFor = reduce ? 300 : 5400;
    timer.current = setTimeout(() => {
      setTyping(true); mark(id, 'read');
      timer.current = setTimeout(() => {
        replyPromise.then((reply) => {
          setThread((th) => [...th, { from: 'bot', text: reply.text, chips: reply.chips, source: reply.source, time: clock() }]);
          setTyping(false); setBusy(false);
        });
      }, typingFor);
    }, pause);
  };

  const handoff = (kind) => {
    const mine = thread.filter((m) => m.from === 'me').map((m) => m.text);
    const typed = draft.trim();
    const all = typed ? [...mine, typed] : mine;
    if (!all.length) { setError(t.empty); inputRef.current?.focus(); return; }
    const body = encodeURIComponent(`${t.intro} ${all.length > 1 ? `${t.asked} ` : ''}${all.join(' / ')}`.slice(0, 900));
    if (kind === 'wa') window.open(`https://wa.me/${digits}?text=${body}`, '_blank', 'noopener,noreferrer');
    else window.location.assign(`sms:${phone.startsWith('+') ? phone : `+${digits}`}?&body=${body}`);
  };

  return (
    <>
      <button type="button" className={`chat-fab${open ? ' open' : ''}`} onClick={() => setOpen((v) => !v)} aria-label={open ? t.close : t.open} aria-expanded={open} aria-controls="chat-panel">
        <span className="chat-dot" aria-hidden="true" />
        <svg viewBox="0 0 24 24" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />}</svg>
      </button>
      <section id="chat-panel" className={`chat-panel${open ? ' open' : ''}`} role="dialog" aria-label={t.title} aria-hidden={!open} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <header><strong>{t.title}</strong><span className="chat-online"><i aria-hidden="true" />{t.online}</span><small>{t.sub}</small></header>
        <div className="chat-log" ref={logRef} role="log" aria-live="polite">
          <p className="chat-bubble bot">{t.hello}</p>
          {thread.length === 0 && <div className="chat-chips">{t.chips.map((c) => <button key={c} type="button" onClick={() => ask(chipQuery(c))} tabIndex={open ? 0 : -1}>{c}</button>)}</div>}
          {thread.map((m, i) => (
            <div key={i} className={`chat-row ${m.from}`}>
              <p className={`chat-bubble ${m.from}`} dir="auto">
                {m.text}
                <span className="chat-meta-line"><time>{m.time}</time>{m.from === 'me' && <Ticks status={m.status} />}</span>
              </p>
              {m.source && <button type="button" className="chat-source" onClick={() => openRef(m.source)} tabIndex={open ? 0 : -1}>Open: {m.source.title} →</button>}
              {m.from === 'bot' && i === thread.length - 1 && m.chips?.length > 0 && (
                <div className="chat-chips">{m.chips.map((c) => <button key={c} type="button" onClick={() => ask(chipQuery(c))} tabIndex={open ? 0 : -1}>{c}</button>)}</div>
              )}
            </div>
          ))}
          {typing && <p className="chat-bubble bot chat-typing" role="status"><span>{t.typing}</span><i /><i /><i /></p>}
        </div>
        <form className="chat-compose" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
          <input ref={inputRef} value={draft} onChange={(e) => { setDraft(e.target.value.slice(0, MAX_LEN)); setError(''); }} placeholder={t.placeholder} aria-label={t.placeholder} maxLength={MAX_LEN} tabIndex={open ? 0 : -1} />
          <button type="submit" disabled={busy} tabIndex={open ? 0 : -1}>{t.send}</button>
        </form>
        <div className="chat-foot">
          {error && <p className="chat-error" role="alert">{error}</p>}
          <div className="chat-actions">
            <button type="button" className="chat-wa" onClick={() => handoff('wa')} tabIndex={open ? 0 : -1}>{t.wa}</button>
            <button type="button" className="chat-sms" onClick={() => handoff('sms')} tabIndex={open ? 0 : -1}>{t.sms}</button>
          </div>
          <p className="chat-note">{t.note}</p>
        </div>
      </section>
    </>
  );
}

