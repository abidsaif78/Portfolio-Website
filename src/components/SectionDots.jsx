import { DECK_ON } from '../hooks/deck';

// Side dots and a small "03 / 05 · Experience" label so visitors always know where they are.
export default function SectionDots({ links, active }) {
  // The full-screen pages bring their own dots and page label.
  if (DECK_ON) return null;
  const anchors = links.filter((l) => l.href.startsWith('#'));
  const index = anchors.findIndex((l) => l.href === `#${active}`);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <>
      <p className={`nav-where${index >= 0 ? ' show' : ''}`} aria-hidden="true">
        {index >= 0 && <><b>{pad(index + 1)}</b> / {pad(anchors.length)} · {anchors[index].label}</>}
      </p>
      <ul className="nav-dots" aria-label="Sections">
        {anchors.map(({ label, href }) => (
          <li key={href}>
            <a href={href} aria-label={label} data-label={label} aria-current={href === `#${active}` ? 'true' : undefined} />
          </li>
        ))}
      </ul>
    </>
  );
}
