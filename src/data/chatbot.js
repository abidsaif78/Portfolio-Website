import { concepts, isArabic, normalise, stem, GROUP_KEYS } from './chatbotNlp';

// Words that appear in many project titles but say nothing about *which* project is meant.
const PROJECT_GENERIC = new Set(['brand', 'brands', 'guideline', 'guidelines', 'identity', 'design', 'designs', 'social', 'media', 'case', 'study', 'concept', 'campaign', 'campaigns', 'website', 'visual', 'unofficial', 'build', 'builder', 'builders', 'official', 'promotional', 'launch', 'redesign', 'build', 'builder', 'driver', 'provider', 'famous', 'challenge', 'fixed']);

// Offline assistant. Every answer is built from the site's own content (services, experience,
// projects, contact), so it stays in step with the admin panel. Where the site says nothing
// (prices, deadlines, availability on a date), it says so and hands over to WhatsApp.

const list = (xs, and) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}` : xs[0] || '');
const shortName = (title) => title.split(/[:：]/)[0].trim();

export function makeContext(content, arContent) {
  const c = content?.contact || {};
  const ar = arContent?.contact || {};
  return {
    c, ar,
    services: content?.services || [], arServices: arContent?.services || [],
    experience: content?.experience || [], projects: content?.projects || [],
    text: content?.text || {},
    behance: c.behance || content?.hero?.behanceUrl,
  };
}

const QUESTION_TYPE = new Set(['price', 'time', 'revise', 'file', 'contact', 'location', 'lang', 'hire', 'cv', 'edu', 'review', 'human', 'tool', 'research', 'motion', 'ai']);
const lines = (s) => (s || '').split('\n').map((l) => l.split('|').map((x) => x.trim()));

const INTENTS = [
  { id: 'hello', keys: ['hello'], reply: (x, a) => a
      ? ['أهلاً بك! 👋 أنا عابد. اسألني عن الخدمات، الأعمال، الخبرة، أو كيفية التواصل.', ['الخدمات', 'الأعمال', 'التواصل', 'الأسعار']]
      : ['Hi there! 👋 I’m Abid. Ask me about my services, work, experience or how to get in touch.', ['Services', 'See my work', 'Pricing', 'Contact']] },
  { id: 'thanks', keys: ['thanks'], reply: (x, a) => a ? ['العفو! إذا أردت التحدث معي مباشرةً اضغط واتساب بالأسفل.', ['التواصل']] : ['You’re welcome! If you’d like to talk to me directly, use the WhatsApp button below.', ['Contact']] },
  { id: 'bye', keys: ['bye'], reply: (x, a) => a ? ['مع السلامة! 👋', []] : ['Goodbye! 👋 Come back any time.', []] },
  { id: 'help', keys: ['help'], reply: (x, a) => a
      ? ['يمكنك سؤالي عن: الخدمات، الأسعار، المدة، الأعمال السابقة، الخبرة، الشهادات، الأدوات، السيرة الذاتية، الموقع، وطريقة التواصل.', ['الخدمات', 'الأعمال', 'الخبرة', 'التواصل']]
      : ['You can ask me about: services, pricing, timelines, past work, experience, education, tools, my resume, location, availability and how to contact me.', ['Services', 'See my work', 'Experience', 'Contact']] },
  { id: 'human', keys: ['human', 'contact human', 'talk human'], reply: (x, a) => a
      ? ['بالطبع. اكتب رسالتك واضغط «واتساب» أو «رسالة نصية» بالأسفل وستصلني رسالتك مباشرةً.', []]
      : ['Of course. Write your message and press WhatsApp or SMS below, and it comes straight to me.', []] },

  { id: 'services', keys: ['service', 'hire service'], reply: (x, a) => {
    const names = (a && x.arServices.length ? x.arServices : x.services).map((s) => s.title);
    return a ? [`أقدّم: ${list(names, 'و')}. أخبرني عن مشروعك وسأوجّهك للخدمة المناسبة.`, ['الأسعار', 'الأعمال', 'التواصل']]
      : [`I offer ${list(names, 'and')}. Tell me about your project and I’ll point you to the right service.`, ['Pricing', 'See my work', 'Contact']]; } },
  { id: 'ux', keys: ['ux', 'service ux', 'hire ux'], reply: (x, a) => { const s = x.services.find((v) => /ui\/ux/i.test(v.title)); return a
      ? ['تصميم تجربة وواجهات المستخدم للتطبيقات والمواقع: من الهيكل الأولي والنماذج التفاعلية إلى أنظمة التصميم.', ['الأعمال', 'التواصل']]
      : [`${s?.desc || 'UI/UX design for mobile apps and websites.'} I work in Figma and more.`, ['See my work', 'Pricing', 'Contact']]; } },
  { id: 'brand', keys: ['brand', 'service brand', 'hire brand'], reply: (x, a) => { const s = x.services.find((v) => /brand/i.test(v.title)); return a
      ? ['هوية بصرية متكاملة: شعار، ألوان، خطوط، ودليل هوية يحافظ على اتساق علامتك.', ['الأعمال', 'التواصل']]
      : [`${s?.desc || 'Logos, typography, colour systems and brand guidelines.'} My portfolio has many brand-guideline case studies.`, ['See my work', 'Pricing', 'Contact']]; } },
  { id: 'social', keys: ['social', 'service social', 'hire social'], reply: (x, a) => { const s = x.services.find((v) => /social/i.test(v.title)); return a
      ? ['تصميم محتوى السوشيال ميديا والحملات الإعلانية: منشورات، بانرات متحركة، وإعلانات، بما في ذلك تصاميم بالعربية.', ['الأعمال', 'التواصل']]
      : [`${s?.desc || 'Social media design and campaign assets.'} I design in both Arabic and English.`, ['See my work', 'Pricing', 'Contact']]; } },
  { id: 'motion', keys: ['motion'], reply: (x, a) => a
      ? ['نعم، أصمم رسومًا متحركة وبانرات متحركة باستخدام After Effects.', ['الأعمال', 'التواصل']]
      : ['Yes, I create motion graphics and animated banners with After Effects as part of my social media and marketing work.', ['See my work', 'Contact']] },
  { id: 'research', keys: ['research'], reply: (x, a) => a
      ? ['نعم، العمل يشمل بحث المستخدمين، خرائط الرحلة، النماذج الأولية واختبار الاستخدام ضمن تصميم المنتج.', ['الخدمات', 'التواصل']]
      : ['Yes. UX research, user journeys, prototyping and usability testing are part of my product design work.', ['Services', 'Contact']] },
  { id: 'ai', keys: ['ai'], reply: (x, a) => { const tools = lines(x.text.aiTools).map((r) => r[1]).filter(Boolean); return a
      ? ['أستخدم الذكاء الاصطناعي لتسريع البحث والأفكار والنماذج الأولية، لكن القرارات التصميمية تبقى لي.', ['الأدوات', 'التواصل']]
      : [`AI speeds up research, ideation and prototyping${tools.length ? ` (${list(tools.slice(0, 6), 'and')})` : ''}. The design decisions stay with me.`, ['Tools', 'Contact']]; } },

  { id: 'price', keys: ['price', 'hire price', 'service price', 'ux price', 'brand price', 'social price'], reply: (x, a) => a
      ? ['السعر يعتمد على حجم المشروع ونطاقه، ولا يوجد سعر ثابت منشور. أرسل تفاصيل مشروعك (الهدف، عدد الصفحات أو المواد، والموعد) عبر واتساب وستحصل على عرض واضح.', ['التواصل', 'المدة']]
      : ['Pricing depends on the scope of each project, so there’s no fixed price list. Send a few details (goal, number of screens or assets, deadline) on WhatsApp and I’ll reply with a clear quote.', ['Contact', 'Timeline']] },
  { id: 'time', keys: ['time', 'hire time', 'price time'], reply: (x, a) => a
      ? ['المدة تعتمد على حجم المشروع. أخبرني بنوع العمل والموعد المطلوب عبر واتساب لتحصل على جدول زمني واقعي.', ['التواصل', 'الأسعار']]
      : ['Timelines depend on the size of the project. Tell me what you need and your deadline on WhatsApp for a realistic schedule.', ['Contact', 'Pricing']] },
  { id: 'revise', keys: ['revise'], reply: (x, a) => a
      ? ['التعديلات والمراجعات يُتفق عليها حسب كل مشروع. اذكرها في رسالتك الأولى عبر واتساب.', ['التواصل']]
      : ['I agree revisions per project. Mention what you expect in your first message on WhatsApp.', ['Contact']] },
  { id: 'file', keys: ['file'], reply: (x, a) => a
      ? ['صيغة الملفات المسلّمة تُحدد حسب المشروع. اذكر ما تحتاجه (مثل ملفات Figma أو PDF) في رسالتك.', ['التواصل']]
      : ['I agree delivery formats per project. Mention what you need (for example Figma files or PDFs) in your message.', ['Contact']] },
  { id: 'hire', keys: ['hire', 'hire contact', 'hire service'], reply: (x, a) => a
      ? [`نعم، أنا منفتح على مشاريع وتعاونات جديدة في قطر وحول العالم (${x.c.availability || ''}). راسلني عبر واتساب بالأسفل.`, ['الأسعار', 'الأعمال', 'التواصل']]
      : [`Yes, I’m open to new projects and collaborations in Qatar and worldwide (${x.c.availability || 'available worldwide'}). Message on WhatsApp below to get started.`, ['Pricing', 'See my work', 'Contact']] },

  { id: 'contact', keys: ['contact', 'hire contact'], reply: (x, a) => a
      ? [`الهاتف/واتساب: ${x.c.phone}\nالبريد: ${x.c.email}\nالموقع: ${x.ar?.location || x.c.location}`, []]
      : [`Phone / WhatsApp: ${x.c.phone}\nEmail: ${x.c.email}\nLocation: ${x.c.location}\nOr use the WhatsApp and SMS buttons below to message me.`, ['Location', 'Resume']] },
  { id: 'location', keys: ['location'], reply: (x, a) => a
      ? [`أنا مقيم في ${x.ar?.location || 'الدوحة، قطر'} وأعمل مع فرق محلية وعن بُعد حول العالم.`, ['التواصل']]
      : [`I’m based in ${x.c.location} and work with teams locally and remotely, worldwide.`, ['Contact', 'Experience']] },
  { id: 'lang', keys: ['lang'], reply: (x, a) => a
      ? ['الموقع متوفر بالعربية والإنجليزية، ويمكنك مراسلتي بأي منهما. المحتوى العربي للسوشيال ميديا جزء من الأعمال.', ['الأعمال']]
      : ['The site is available in English and Arabic, and you can message me in either. Arabic social media design is part of my portfolio.', ['See my work']] },

  { id: 'portfolio', keys: ['portfolio'], reply: (x, a) => a
      ? [`تصفّح قسم «الأعمال» في الموقع، أو ملفي على Behance: ${x.behance}`, ['الخبرة', 'التواصل']]
      : [`Browse the Work section of this site (press Ctrl+K to search projects), or see my Behance: ${x.behance}`, ['Experience', 'Contact']] },
  { id: 'cv', keys: ['cv'], reply: (x, a) => a
      ? ['يمكنك تحميل السيرة الذاتية من زر «السيرة» في القائمة العلوية.', ['الخبرة', 'التواصل']]
      : ['You can download the resume from the “Resume” link in the top menu.', ['Experience', 'Contact']] },
  { id: 'exp', keys: ['exp'], reply: (x, a) => { const jobs = x.experience; const first = jobs.find((j) => j.current) || jobs[0]; return a
      ? [`لدي خبرة تتجاوز 8 سنوات في تصميم التطبيقات والمواقع والهويات. أعمل حاليًا كـ${first?.role} في ${first?.company}.`, ['الشهادات', 'الأعمال']]
      : [`I have 8+ years of experience designing apps, websites and brands. Right now I’m ${first?.role} at ${first?.company}. Before that: ${list(jobs.slice(1).map((j) => j.company), 'and')}.`, ['Education', 'See my work']]; } },
  { id: 'current', keys: ['current', 'exp current'], reply: (x, a) => { const j = x.experience.find((v) => v.current) || x.experience[0]; return a
      ? [`أعمل حاليًا كـ${j?.role} في ${j?.company} (${j?.period}).`, ['الخبرة']]
      : [`I’m currently ${j?.role} at ${j?.company} (${j?.period}). ${j?.desc}`, ['Experience']]; } },
  { id: 'edu', keys: ['edu'], reply: (x, a) => { const certs = lines(x.text.certs).map((r) => r[1]).filter(Boolean); return a
      ? [`حاصل على ${x.text.degree || 'بكالوريوس علوم الحاسب'} وتخصص في UI/UX من معهد كاليفورنيا للفنون (CalArts). شهادات: ${certs.length}.`, ['الخبرة']]
      : [`I hold a ${x.text.degree} (${x.text.school}), plus a UI/UX specialization from the California Institute of the Arts. Certifications: ${list(certs, 'and')}.`, ['Experience', 'Tools']]; } },
  { id: 'tool', keys: ['tool'], reply: (x, a) => { const sw = lines(x.text.software).map((r) => r[1]).filter(Boolean); return a
      ? [`أعمل بـ${list(sw, 'و')}.`, ['الذكاء الاصطناعي', 'التواصل']]
      : [`I work with ${list(sw, 'and')}.`, ['AI', 'Contact']]; } },
  { id: 'review', keys: ['review'], reply: (x, a) => a
      ? [`${x.text.reviewsSummary || 'تقييمات العملاء'} — يمكنك رؤيتها في قسم الآراء في الموقع.`, ['الأعمال', 'التواصل']]
      : [`${x.text.reviewsSummary || 'Client reviews'}. You can read them in the reviews section of this site.`, ['See my work', 'Contact']] },
];

const CHIP_TO_QUERY = {
  'Services': 'services', 'See my work': 'portfolio', 'Pricing': 'price', 'Contact': 'contact', 'Timeline': 'timeline', 'Location': 'location', 'Resume': 'cv',
  'Experience': 'experience', 'Education': 'education', 'Tools': 'tools', 'AI': 'ai',
  'الخدمات': 'الخدمات', 'الأعمال': 'الاعمال', 'التواصل': 'التواصل', 'الأسعار': 'الاسعار', 'المدة': 'المدة', 'الخبرة': 'الخبرة', 'الشهادات': 'الشهادات', 'الأدوات': 'الادوات', 'الذكاء الاصطناعي': 'ذكاء اصطناعي',
};
export const chipQuery = (label) => CHIP_TO_QUERY[label] || label;

function projectAnswer(x, hits, a) {
  const p = hits[0];
  const more = hits.length > 1 ? hits.slice(1, 4).map((h) => shortName(h.title)) : [];
  const kind = p.category || 'project';
  return a
    ? [`نعم، عملتُ على «${shortName(p.title)}» (${p.industry || p.category}).${more.length ? ` وأيضًا: ${more.join('، ')}.` : ''} ابحث عنه في قسم الأعمال (Ctrl+K).`, ['الأعمال', 'التواصل']]
    : [`Yes, I worked on ${shortName(p.title)} (${p.industry || kind}).${more.length ? ` Related: ${more.join(', ')}.` : ''} Find it in the Work section (Ctrl+K to search).`, ['See my work', 'Contact']];
}

function findProjects(x, qConcepts, raw) {
  const q = normalise(raw);
  const tokens = new Set(qConcepts);
  const usable = (w) => w.length > 3 && !PROJECT_GENERIC.has(w) && !GROUP_KEYS.has(stem(w));
  const hit = (w) => tokens.has(w) || tokens.has(stem(w));
  const scored = x.projects.map((p) => {
    const title = normalise(shortName(p.title)).split(' ');
    const industry = normalise(p.industry || '').split(' ');
    let s = 0;
    if (q.length > 5 && !qConcepts.some((t) => GROUP_KEYS.has(t)) && normalise(shortName(p.title)).includes(q)) s += 6;
    title.forEach((w) => { if (usable(w) && hit(w)) s += 4; });
    industry.forEach((w) => { if (usable(w) && hit(w)) s += 2; });
    return [p, s];
  }).filter(([, s]) => s >= 4).sort((l, r) => r[1] - l[1]);
  return scored.map(([p]) => p);
}

function findJob(x, raw) {
  const q = normalise(raw);
  return x.experience.find((j) => { const name = normalise(j.company).split(' ')[0]; return name.length > 3 && q.includes(name); });
}

// returns { text, chips, matched }
export function answer(message, x) {
  const ar = isArabic(message);
  const extra = new Set(x.projects.flatMap((p) => normalise(`${shortName(p.title)} ${p.industry || ''}`).split(' ')).filter((w) => w.length > 4 && /^[a-z]+$/.test(w)));
  const cs = concepts(message, extra);
  const set = new Set(cs);

  let best = null; let bestScore = 0;
  for (const it of INTENTS) {
    let s = 0;
    for (const key of it.keys) {
      const parts = key.split(' ');
      if (parts.every((p) => set.has(p))) s = Math.max(s, parts.length * parts.length * 2 + 1);
    }
    if (s && QUESTION_TYPE.has(it.id)) s += 1;
    if (s > bestScore) { best = it; bestScore = s; }
  }
  if (set.size === 1 && best) bestScore += 1;

  const job = findJob(x, message);
  if (job && (!best || bestScore < 5 || ['exp', 'current', 'hello', 'portfolio'].includes(best.id))) {
    return { text: ar ? `عملتُ في ${job.company} كـ${job.role} (${job.period}): ${job.desc}` : `${job.role} at ${job.company} (${job.period}): ${job.desc}`, chips: ar ? ['الخبرة', 'التواصل'] : ['Experience', 'Contact'], matched: true, id: 'job' };
  }
  const projects = findProjects(x, cs, message);
  if (projects.length && (!best || ['portfolio', 'exp', 'services', 'hello', 'ux', 'brand', 'social'].includes(best.id) || bestScore <= 3)) {
    const [text, chips] = projectAnswer(x, projects, ar);
    return { text, chips, matched: true, id: 'project' };
  }
  if (best) { const [text, chips] = best.reply(x, ar); return { text, chips, matched: true, id: best.id }; }

  return {
    text: ar ? 'لست متأكدًا من الإجابة، لكنني سأجيبك بنفسي. اكتب سؤالك واضغط «واتساب» أو «رسالة نصية» بالأسفل، أو جرّب: الخدمات، الأسعار، الأعمال، الخبرة.'
      : 'I’m not sure about that one, but I’ll answer it personally. Write your question and press WhatsApp or SMS below, or try: services, pricing, work, experience.',
    chips: ar ? ['الخدمات', 'الأسعار', 'التواصل'] : ['Services', 'Pricing', 'Contact'],
    matched: false, id: 'fallback',
  };
}
