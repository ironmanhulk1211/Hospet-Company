import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingContact, bookingDetailsError, formatBookingRequest } from '../src/booking.js';
import { telephoneLink } from '../src/payment.js';
import { electricalShop, services } from '../src/services.js';

const details = {
  customerName: 'Asha Rao',
  customerPhone: '+91 98765 43210',
  address: '4 Example Lane\nHosapete',
  issue: 'Door hinge needs repair',
  transactionReference: '123456789012',
};

test('booking drafts route to the selected service and contain the details for manual verification', () => {
  for (const [index, service] of services.entries()) {
    const configuredService = {
      ...service,
      phone: `+91987654321${index}`,
      upiId: `service${index}@example`,
      upiName: 'Test Team',
      bookingFee: 149,
    };
    const request = formatBookingRequest(configuredService, details);
    assert.equal(request.contact, 'sms:' + telephoneLink(configuredService.phone).slice(4));
    assert.ok(request.message.includes('Service: ' + service.name));
    assert.ok(request.message.includes('Address: 4 Example Lane Hosapete'));
    assert.ok(request.message.includes('UPI reference: 123456789012'));
    assert.ok(!request.contact.includes('123456789012'));
  }
});

test('booking is unavailable for an unconfigured shop or a missing contact', () => {
  assert.equal(bookingContact(electricalShop), null);
  assert.equal(formatBookingRequest(electricalShop, details), null);
  assert.equal(bookingContact({ ...services[0], phone: '' }), null);
  const shop = { ...electricalShop, phone: '+91 91000 00000', upiName: 'Shop', upiId: 'shop@example', bookingFee: 149 };
  assert.equal(bookingContact(shop), 'sms:+919100000000');
});

test('request validation rejects blank details, malformed phone numbers and missing references', () => {
  assert.equal(bookingDetailsError({ ...details, address: '  ' }), 'requiredBookingDetails');
  assert.equal(bookingDetailsError({ ...details, customerPhone: 'abc' }), 'invalidBookingPhone');
  assert.equal(bookingDetailsError({ ...details, transactionReference: undefined }), 'invalidBookingReference');
  assert.equal(formatBookingRequest(services[0], { ...details, transactionReference: '12!' }), null);
});
