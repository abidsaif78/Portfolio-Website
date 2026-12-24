// What the editor shows. `shared` fields are written to both languages.
const f = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const shared = { shared: true };

export const FORMS = {
  profile: { group: 'nav', fields: [
    f('name', 'Name'), f('subtitle', 'Subtitle'), f('availableText', 'Availability badge'), f('available', 'Show badge', 'toggle', shared),
  ] },
  hero: { group: 'hero', fields: [
    f('bio', 'Bio', 'textarea'), f('roles', 'Role chips', 'tags'), f('ctaPrimary', 'Main button'), f('ctaSecondary', 'Second link'),
    f('behanceUrl', 'Behance URL', 'url', shared), f('location', 'Location line'), f('yearsExp', 'Years of experience'),
  ] },
  contact: { group: 'contact', fields: [
    f('heading', 'Heading'), f('subtext', 'Subtext', 'textarea'), f('email', 'Email', 'email', shared), f('phone', 'Phone', 'text', shared),
    f('location', 'Location'), f('availability', 'Availability note'), f('behance', 'Behance', 'url', shared),
    f('linkedin', 'LinkedIn', 'url', shared), f('facebook', 'Facebook', 'url', shared), f('youtube', 'YouTube', 'url', shared),
    f('bookingUrl', 'Booking link (Calendly, Cal.com… shows a Book a call button)', 'url', shared),
    f('formMode', 'Contact form delivery', 'select', { ...shared, heading: 'Contact form', options: [
      ['mailto', "Open the visitor's email app (no setup)"], ['web3forms', 'Web3Forms (arrives in your inbox)'], ['endpoint', 'Other form service (https endpoint)'],
    ] }),
    f('formKey', 'Web3Forms access key (it is public by design)', 'text', shared), f('formEndpoint', 'Form endpoint URL', 'url', shared),
  ] },
};

const T = 'textarea';
const section = (title, ...rows) => rows.map(([key, label, type], i) => f(key, label, type || 'text', i ? {} : { heading: title }));
FORMS.text = { group: 'text', fields: [
  ...section('Hero headline', ['heroKicker', 'Small line above'], ['heroHeading', 'Headline', T], ['heroRoles', 'Roles line'], ['heroContact', 'Second button'], ['heroProof', 'Numbers (value | label)', T]),
  ...section('Menu and footer', ['navWork', 'Work link'], ['navExperience', 'Experience link'], ['navAbout', 'About link'], ['navContact', 'Contact link'], ['hireMe', 'Hire button'], ['footerBlurb', 'Footer line']),
  ...section('Selected work', ['workLabel', 'Small label'], ['workHeading', 'Heading', T], ['workIntro', 'Intro', T], ['workAll', 'All projects'], ['viewProject', 'View button'], ['filterAll', 'Filter: all'], ['filterUiux', 'Filter: UI/UX'], ['filterSocial', 'Filter: social'], ['filterBranding', 'Filter: branding'], ['filterConcepts', 'Filter: concepts'], ['showAll', 'Show all button'], ['showLess', 'Show fewer button']),
  ...section('Experience', ['experienceLabel', 'Small label'], ['experienceHeading', 'Heading', T], ['highlightsTitle', 'Highlights title'], ['toolsTitle', 'Tools title']),
  ...section('About', ['aboutLabel', 'Small label'], ['aboutHeading', 'Heading', T], ['aboutFirst', 'First paragraph', T], ['aboutSecond', 'Second paragraph', T],
    ['educationTitle', 'Education title'], ['degree', 'Degree'], ['school', 'School and dates'], ['skillsTitle', 'Skills title'], ['skills', 'Skills (group | skill, skill)', T], ['stats', 'Numbers (value | label)', T],
    ['softwareTitle', 'Software title'], ['software', 'Software (icon | name)', T], ['aiTitle', 'AI row title'], ['aiTools', 'AI tools (icon | name)', T], ['aiNote', 'AI note', T], ['certsTitle', 'Certifications title'], ['certs', 'Certifications (year | title | organisation)', T]),
  ...section('Services and reviews', ['servicesLabel', 'Services label'], ['servicesHeading', 'Services heading', T], ['reviewsLabel', 'Reviews label'], ['reviewsHeading', 'Reviews heading', T], ['reviewsSummary', 'Rating line']),
  ...section('Contact', ['contactLabel', 'Small label'], ['contactHeading', 'Heading', T], ['emailLabel', 'Email label'], ['phoneLabel', 'Phone label'], ['portfolioLabel', 'Portfolio label'], ['locationLabel', 'Location label'],
    ['formName', 'Name field'], ['formNameHint', 'Name hint'], ['formProject', 'Project field'], ['formProjectHint', 'Project hint'], ['formMessage', 'Message field'], ['formMessageHint', 'Message hint'], ['formSend', 'Send button'],
    ['formSending', 'While sending'], ['formSentTitle', 'Sent title'], ['formSentText', 'Sent message'], ['formOpenedTitle', 'Email app title'], ['formOpenedText', 'Email app message', T], ['formFailed', 'Failure message']),
] };

export const LISTS = {
  projects: {
    title: 'Projects', one: 'project', label: i => i.title, meta: i => [i.category, i.year].filter(Boolean).join(' · '), thumb: i => i.image,
    blank: { category: '', title: 'New project', industry: '', company: '', year: '', desc: '', role: '', problem: '', solution: '', process: '', result: '', metrics: '', evidence: '', kind: '', tags: [], accent: '#c9a96e', image: '', screens: [], hidden: false, featured: false },
    fields: [
      f('hidden', 'Hidden from visitors', 'toggle', shared), f('featured', 'Featured (shown first)', 'toggle', shared),
      f('image', 'Cover image', 'image', shared), f('screens', 'Slideshow screens', 'gallery', shared), f('title', 'Title'), f('category', 'Category'), f('industry', 'Industry (shown in the work list)'),
      f('company', 'Company'), f('year', 'Year', 'text', shared), f('desc', 'Description', 'textarea'),
      f('role', 'Case study: your role (optional)', 'text', { heading: 'Case study (optional: shown in the project view only when filled in)' }), f('problem', 'Case study: the challenge', 'textarea'),
      f('solution', 'Case study: your approach', 'textarea'), f('process', 'Case study: process steps (one per line)', 'textarea'), f('result', 'Case study: the outcome', 'textarea'), f('metrics', 'Case study: numbers (one per line, as value | label)', 'textarea'), f('evidence', 'Case study: evidence (one per line, as Research | what you did)', 'textarea'), f('kind', 'Type: concept, personal or client (blank = detected)', 'text', shared),
      f('tags', 'Tags', 'tags'), f('accent', 'Accent colour', 'color', shared),
    ],
  },
  experience: {
    title: 'Experience', one: 'role', label: i => i.role, meta: i => [i.company, i.period].filter(Boolean).join(' · '),
    blank: { role: 'New role', company: '', sub: '', period: '', accent: '#c9a96e', current: false, desc: '', highlights: [], tools: [] },
    fields: [
      f('role', 'Role'), f('company', 'Company'), f('sub', 'Sub-line'), f('period', 'Period'), f('current', 'Current role', 'toggle', shared),
      f('desc', 'Description', 'textarea'), f('highlights', 'Highlights', 'tags'), f('tools', 'Tools', 'tags'), f('accent', 'Accent colour', 'color', shared),
    ],
  },
  services: {
    title: 'Services', one: 'service', label: i => i.title, meta: i => (i.tags || []).join(', '),
    blank: { title: 'New service', accent: '#c9a96e', desc: '', tags: [] },
    fields: [f('title', 'Title'), f('desc', 'Description', 'textarea'), f('tags', 'Tags', 'tags'), f('accent', 'Accent colour', 'color', shared)],
  },
  reviews: {
    title: 'Reviews', one: 'review', label: i => i.name, meta: i => i.text,
    blank: { name: 'New reviewer', role: '', avatar: 'NR', color: '#c9a96e', rating: 5, date: '', text: '' },
    fields: [
      f('name', 'Name'), f('role', 'Role'), f('text', 'Review', 'textarea'), f('date', 'Date label'),
      f('rating', 'Stars', 'rating', shared), f('avatar', 'Initials', 'text', shared), f('color', 'Avatar colour', 'color', shared),
    ],
  },
};
