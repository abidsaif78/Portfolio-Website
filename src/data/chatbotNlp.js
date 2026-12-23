// Tiny offline language helpers for the chat assistant: normalising, synonym folding and typo repair.
// English and Arabic are both handled; nothing here talks to a server.

const AR_DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;
const STOP = new Set(('a an the i me my we our you your is are am was were be been do does did can could would should will shall may might to of for in on at by with and or but if so as it its this that these those there here about please pls tell want need like get got have has had just also any some more very really ' +
  'في من على الى الي عن مع هل ما ماذا هو هي انا انت لي لك لو او ثم قد كان يا').split(' '));

export const isArabic = (s) => /[\u0600-\u06FF]/.test(s);

export function normalise(s) {
  return s.toLowerCase().replace(/(?<![a-z])ur(?![a-z])/g, 'your')
    .replace(AR_DIACRITICS, '')
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^a-z0-9\u0600-\u06FF\s+]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function stem(w) {
  if (/[\u0600-\u06FF]/.test(w)) {
    let t = w.length > 4 && w.startsWith('ال') ? w.slice(2) : w;
    if (t.length >= 5) t = t.replace(/(كم|نا|ها|ك)$/, '');
    return t;
  }
  if (w.length <= 3) return w;
  if (/(ies|ied)$/.test(w)) return `${w.slice(0, -3)}y`;
  if (/(sses|xes|zes|ches|shes)$/.test(w)) return w.slice(0, -2);
  return w.replace(/(ing|ers|er|ed|s)$/, '') || w;
}

const PHRASES = [
  [/\bhow much\b/g, ' price '], [/\bwhat do you do\b/g, ' services '], [/\bwhat (?:can|do) you (?:offer|provide)\b/g, ' services '],
  [/\bget in touch\b/g, ' contact '], [/\bwork with (?:you|me|us)\b/g, ' hire '], [/\bnew clients?\b/g, ' hire '],
  [/\b(?:your|ur|previous|past|recent|show me|see) (?:work|works)\b/g, ' portfolio '], [/\bexamples? of (?:your )?work\b/g, ' portfolio '],
  [/\bwho are you\b/g, ' exp '], [/\bwhere (?:do|did) you (?:study|studied|graduate)\b/g, ' education '],
  [/\bwhere do you work\b/g, ' current '], [/\bwhere (?:are|r) you\b/g, ' location '],
  [/\bwhat software\b/g, ' tools '], [/\bhow long\b/g, ' time '], [/\bhow many (?:years|yrs)\b/g, ' experience '],
  [/\bwhat (?:kind|type|sort)s? of (?:design )?(?:work|services?|stuff)\b/g, ' services '], [/\bwhat can you (?:help|do)\b/g, ' services '],
  [/\bafter effects\b/g, ' motion '], [/\b(?:your|previous|past|recent|show me|see|any) projects?\b/g, ' portfolio '],
  [/\bare you free\b/g, ' hire '], [/\bwhat (?:do|did) (?:your )?(?:clients?|customers?) say\b/g, ' review '],
  [/\b(?:speak|talk|chat) (?:to|with) (?:abid|someone|somebody|a person|a human|a real)\b/g, ' human '], [/كم تاخذ/g, ' موعد '],
  [/\bwhich (?:companies|employers?)\b/g, ' exp '], [/\bof (?:your |the |past |previous )*projects?\b/g, ' portfolio '],
  [/\bwhich school\b|\bschool (?:did|do) you\b/g, ' education '],
  [/كم سنه/g, ' خبره '], [/كم (?:المده|يستغرق|يوم)/g, ' موعد '],
];

// canonical concept -> words that mean it
const GROUPS = {
  price: 'price prices pricing estimate estimated ballpark cost costs fee fees rate rates charge charges quote quotation budget expensive cheap afford affordable package packages how-much paid payment pay invoice deposit installment سعر اسعار تكلفه تكاليف كم سعره ميزانيه رسوم ثمن تسعيره دفع اقساط عرض-سعر',
  time: 'time timeline turnaround deadline duration fast quick quickly urgent rush weeks days finish finished complete ready when موعد مده وقت متى سريع مستعجل تسليم كم-يوم اسبوع',
  hire: 'hire hiring engage book booking available availability freelance freelancer commission collaborate collaboration partner partnership project proposal start begin onboard توظيف احجز حجز متاح متوفر تعاون شراكه مشروع ابدا',
  contact: 'contact reach call phone mobile number telephone whatsapp sms text message email mail address touch talk meeting meet zoom تواصل اتواصل نتواصل اتصال اتصل هاتف جوال رقم واتساب واتس رساله ايميل بريد اجتماع مكالمه',
  location: 'location based live located city country office qatar doha remote remotely worldwide abroad overseas international مكان وين موقع مقيم قطر الدوحه عن-بعد',
  service: 'service services offer offers offering provide specialise specialize specialties specialty skills expertise capabilities خدمات تقدم تعمل مهارات تخصص',
  ux: 'ux ui uiux interface interfaces wireframe wireframes wireframing prototype prototypes prototyping figma app apps application mobile website websites web landing screen screens dashboard تصميم-واجهات واجهات تطبيق تطبيقات موقع مواقع فيجما',
  brand: 'brand branding identity logo logos logotype guideline guidelines rebrand rebranding typography palette stationery هويه شعار لوجو علامه بصريه',
  social: 'social instagram facebook tiktok post posts campaign campaigns ad ads advertising banner banners marketing content linkedin-post سوشيال انستقرام اعلان اعلانات حمله حملات بوستات منشورات تسويق',
  motion: 'motion animation animated effects video reel reels aftereffects after-effects gif animations موشن انيميشن فيديو',
  research: 'research interview interviews testing test usability persona journey بحث اختبار مستخدمين',
  ai: 'ai artificial-intelligence chatgpt claude midjourney firefly automation vibe-coding vibe ذكاء اصطناعي',
  portfolio: 'portfolio samples sample examples case case-study behance previous showcase gallery اعمال معرض نماذج سابقه بورتفوليو',
  cv: 'cv resume curriculum download pdf سيره ذاتيه سي-في',
  exp: 'experience experienced years background career history خبره خبرات سنوات سنه شركات',
  edu: 'education degree university study studied college certificate certifications course courses graduate تعليم شهاده جامعه دراسه درست تعلمت دورات شهادات',
  tool: 'tool tools software program programs photoshop illustrator indesign xd premiere stack adobe برنامج برامج ادوات',
  hello: 'hello hi hey hiya howdy salam hola yo morning evening greetings good-morning good-evening سلام السلام مرحبا اهلا هلا صباح مساء',
  thanks: 'thanks thank thx ty appreciated appreciate cheers شكرا شكرا-لك مشكور يعطيك',
  bye: 'bye goodbye later cya farewell see-you مع-السلامه وداعا',
  human: 'human agent someone representative انسان شخص حقيقي صاحب بنفسك',
  help: 'help menu options assist what-can ask مساعده خيارات قائمه',
  lang: 'language languages arabic english urdu عربي انجليزي لغات لغه',
  revise: 'revision revisions changes edits modify modifications feedback rounds تعديل تعديلات ملاحظات',
  file: 'file files source sources source-files editable psd ai-file deliverables formats export ملفات مصدر',
  review: 'review reviews rating ratings testimonial testimonials google stars تقييم تقييمات اراء عملاء',
  current: 'now currently current today present moi ministry interior وزاره الداخليه حاليا',
};

const SYN = new Map();
Object.entries(GROUPS).forEach(([canon, list]) => list.split(' ').forEach((w) => {
  if (!w.includes('-')) SYN.set(stem(normalise(w)), canon);
}));

export const GROUP_KEYS = new Set(Object.keys(GROUPS));
export { stem };
const RAW_VOCAB = [...new Set(Object.values(GROUPS).flatMap((l) => l.split(' ')).filter((w) => !w.includes('-') && /^[a-z]{5,}$/.test(w)))];

// Optimal-string-alignment distance (a swap of two letters costs 1), bailing out above `max`.
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

// Repairs a misspelt word to a known one (same first letter, small distance); otherwise leaves it.
function repair(word, extraRaw) {
  if (word.length < 5 || /[\u0600-\u06FF]/.test(word)) return word;
  if (SYN.has(stem(word)) || extraRaw?.has(word)) return word;
  const max = word.length >= 8 ? 2 : 1;
  let best = word; let bestD = max + 1;
  for (const pool of [RAW_VOCAB, extraRaw ? [...extraRaw] : []]) {
    for (const v of pool) {
      if (v[0] !== word[0]) continue;
      const dist = editDistance(word, v, max);
      if (dist < bestD) { bestD = dist; best = v; }
    }
  }
  return best;
}

// -> array of canonical concepts for a message (stopwords dropped, synonyms folded, typos repaired)
export function concepts(message, extraRaw) {
  let text = normalise(message);
  for (const [re, to] of PHRASES) text = text.replace(re, to);
  const out = [];
  for (const raw of text.split(' ')) {
    if (!raw || STOP.has(raw)) continue;
    const fixed = repair(raw, extraRaw);
    const st = stem(fixed);
    out.push(SYN.get(st) || (GROUP_KEYS.has(fixed) ? fixed : st));
  }
  return out;
}
