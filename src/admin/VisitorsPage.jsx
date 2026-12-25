const DASHBOARD = 'https://abid.goatcounter.com/';

const EVENTS = [
  ['project-01 … project-18', 'A visitor opened that project (the number is the project id)'],
  ['opened-30-second-view', 'Opened the recruiter quick view'],
  ['opened-cv-page', 'Opened the printable CV'],
  ['opened-job-match', 'Opened "Match a job description"'],
  ['matched-a-job-description', 'Actually ran a job match (strong interest)'],
  ['opened-shortlist / saved-project-pdf', 'Used the shortlist or saved a one-page project PDF'],
  ['requested-a-call', 'Pressed "Request a 15-min call" (best signal)'],
  ['clicked-email', 'Clicked an email link'],
  ['downloaded-resume', 'Downloaded the Resume PDF'],
  ['clicked-linkedin / clicked-behance', 'Went to your LinkedIn or Behance'],
];

/** Where to read the visit counts, and what each event name means. The numbers live in GoatCounter, not here. */
export default function VisitorsPage() {
  return (
    <>
      <section className="card">
        <h3>Visitors</h3>
        <p className="hint">Counts are private and cookie-free. They appear on the live site only, never on localhost, and your own visits count unless you add <code>?notrack</code> to the address.</p>
        <p><a className="btn" href={DASHBOARD} target="_blank" rel="noopener noreferrer">Open the visitor dashboard</a></p>
      </section>
      <section className="card">
        <h3>What to look for</h3>
        <p className="hint">On the dashboard, the main chart is page visits. Events (project opens, call requests and so on) are listed under the same page; use the “Show events” toggle if they are hidden.</p>
        <ul className="sections">
          {EVENTS.map(([name, meaning]) => (
            <li key={name}><b><code>{name}</code></b><span className="hint">{meaning}</span></li>
          ))}
        </ul>
      </section>
    </>
  );
}
