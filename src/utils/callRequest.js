// Keep existing local portfolio drafts connected until they inherit the published link.
const defaultBookingUrl = 'https://calendly.com/abidsaif697/15min';

export function callLinkProps(contact) {
  const url = contact?.bookingUrl?.trim() || defaultBookingUrl;
  return {
    href: /^https:\/\//i.test(url) ? url : defaultBookingUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
    'data-booking': true,
  };
}

export const callLabel = lang => lang === 'ar' ? 'احجز مكالمة لمدة 15 دقيقة' : 'Book a 15-min call';
