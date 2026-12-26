import { siAtlassian, siGoogle, siMeta } from 'simple-icons';
import './OrgLogo.css';

// Issuer marks for the certifications. Only used beside the issuer's own name.
const MARKS = [
  { match: /atlassian/i, icon: siAtlassian },
  { match: /\bmeta\b/i, icon: siMeta },
  { match: /\bgoogle\b/i, icon: siGoogle },
];

/** The issuer's mark when one is available; California Institute of the Arts gets a plain text badge. */
export default function OrgLogo({ org }) {
  const found = MARKS.find((m) => m.match.test(org));
  if (found) {
    return (
      <svg className="org-logo" viewBox="0 0 24 24" role="img" aria-label={found.icon.title} width="22" height="22">
        <path d={found.icon.path} fill="currentColor" />
      </svg>
    );
  }
  if (/california institute of (the )?arts/i.test(org)) return <span className="org-logo org-badge" aria-hidden="true">CalArts</span>;
  return null;
}
