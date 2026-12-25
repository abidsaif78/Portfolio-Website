// App badges drawn in code. Names not listed here fall back to the emoji typed in the admin.

import claude from '../assets/logos/claude-color.svg';
import claudeCode from '../assets/logos/claudecode-color.svg';
import codex from '../assets/logos/codex-color.svg';
import antigravity from '../assets/logos/antigravity-color.svg';
import figcraft from '../assets/logos/figcraft.png';
import stitch from '../assets/logos/stitch.png';
import firefly from '../assets/logos/firefly.png';
import midjourney from '../assets/logos/midjourney.svg';

const SIZE = 28;

// Owners' logos, see assets/logos/NOTICE.txt. Claude Design uses the Claude mark.
const LOGOS = { 'claude design': claude, 'claude code': claudeCode, codex, 'chatgpt codex': codex, figcraft, 'google stitch': stitch, firefly, 'adobe firefly': firefly, 'google antigravity': antigravity, midjourney };

// [letters, background, lettering] in the style of an app tile.
const BADGES = {
  'adobe xd': ['Xd', '#470137', '#ff61f6'],
  photoshop: ['Ps', '#001e36', '#31a8ff'],
  illustrator: ['Ai', '#330000', '#ff9a00'],
  indesign: ['Id', '#49021f', '#ff3366'],
  'after effects': ['Ae', '#00005b', '#9999ff'],
  'premiere pro': ['Pr', '#00005b', '#9999ff'],
  lightroom: ['Lr', '#001e36', '#31a8ff'],
};

function Figma() {
  return (
    <svg width={SIZE} height={SIZE} viewBox="-9.5 0 57 57" aria-hidden="true">
      <path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
      <path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
      <path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
      <path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
      <path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
    </svg>
  );
}

// Four-square Office-style mark for the Microsoft 365 suite (PowerPoint, Word, Excel, Outlook, Teams).
function Microsoft365() {
  return (
    <svg width={SIZE} height={SIZE} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3" y="3" width="12.5" height="12.5" rx="2" fill="#f25022" />
      <rect x="16.5" y="3" width="12.5" height="12.5" rx="2" fill="#7fba00" />
      <rect x="3" y="16.5" width="12.5" height="12.5" rx="2" fill="#00a4ef" />
      <rect x="16.5" y="16.5" width="12.5" height="12.5" rx="2" fill="#ffb900" />
    </svg>
  );
}

export default function SoftwareIcon({ name, fallback }) {
  const key = String(name).trim().toLowerCase();
  if (key === 'figma') return <Figma />;
  if (key === 'microsoft 365') return <Microsoft365 />;
  if (LOGOS[key]) return <img src={LOGOS[key]} width={SIZE} height={SIZE} alt="" />;
  const badge = BADGES[key] || BADGES[key.replace(/^adobe /, '')];
  if (!badge) return <span style={{ fontSize: '20px' }}>{fallback}</span>;
  const [letters, background, color] = badge;
  return (
    <svg width={SIZE} height={SIZE} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7" fill={background} stroke={color} strokeWidth="1.5" />
      <text x="16" y="21.5" textAnchor="middle" direction="ltr" fill={color} fontFamily="Inter, Arial, sans-serif" fontSize="15" fontWeight="700">{letters}</text>
    </svg>
  );
}
