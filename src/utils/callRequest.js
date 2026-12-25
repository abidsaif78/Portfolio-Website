/** A ready-written email asking Abid for a short intro call, so a recruiter only has to press send. */
export const callRequestHref = (email) => {
  const subject = 'Intro call request: 15 minutes';
  const body = 'Hi Abid,\n\nI came across your portfolio and would like a short intro call (about 15 minutes).\n\nRole / company:\nWhat I would like to discuss:\nTimes that suit me (with time zone):\n\nThank you,';
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
