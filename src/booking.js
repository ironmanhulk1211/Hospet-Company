import { paymentReady, telephoneLink } from './payment.js';

export function bookingContact(service) {
  const phoneLink = telephoneLink(service?.phone || '');
  return phoneLink && paymentReady(service) ? 'sms:' + phoneLink.slice('tel:'.length) : null;
}

export function bookingDetailsError(details) {
  if (!['customerName', 'address', 'issue'].every((key) => details[key]?.trim())) return 'requiredBookingDetails';
  if (!telephoneLink(details.customerPhone || '')) return 'invalidBookingPhone';
  if (!/^[a-z0-9-]{6,40}$/i.test((details.transactionReference || '').trim())) return 'invalidBookingReference';
  return null;
}

export function formatBookingRequest(service, details) {
  const contact = bookingContact(service);
  if (!contact || bookingDetailsError(details)) return null;
  // Keep each field on its own line so the service team can review the draft.
  const field = (key) => details[key].trim().replace(/\s+/g, ' ');
  return {
    contact,
    message: [
      'Hospet Company booking request',
      'Service: ' + service.name,
      'Customer: ' + field('customerName'),
      'Phone: ' + field('customerPhone'),
      'Address: ' + field('address'),
      'Issue: ' + field('issue'),
      'UPI reference: ' + field('transactionReference'),
    ].join('\n'),
  };
}
