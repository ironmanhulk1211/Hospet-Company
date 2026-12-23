import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBookingFee, makeAppPaymentLink, makePaymentLink, paymentReady, serviceQrImage, telephoneLink } from '../src/payment.js';
import { electricalShop, services } from '../src/services.js';
import { translations } from '../src/translations.js';

const fixtures = [
  { name: 'Fabrication', upiId: 'fabrication@example', upiName: 'Fabrication Team', bookingFee: 100 },
  { name: 'Electrical', upiId: 'electrical@example', upiName: 'Electrical Team', bookingFee: 200 },
  { name: 'Technology', upiId: 'technology@example', upiName: 'Technology Team', bookingFee: 300 },
];

test('each service payment uses its own account, charge and customer note', () => {
  for (const service of fixtures) {
    const link = new URL(makePaymentLink(service, '  Asha  Rao  '));
    assert.equal(link.protocol, 'upi:');
    assert.equal(link.hostname, 'pay');
    assert.equal(link.searchParams.get('pa'), service.upiId);
    assert.equal(link.searchParams.get('pn'), service.upiName);
    assert.equal(link.searchParams.get('am'), service.bookingFee.toFixed(2));
    assert.equal(link.searchParams.get('cu'), 'INR');
    assert.equal(link.searchParams.get('tn'), `Hospet Company - ${service.name} - Asha Rao`);
  }
});

test('payment requests require a name and complete verified service details', () => {
  assert.equal(makePaymentLink(fixtures[0], '  '), null);
  assert.equal(makePaymentLink({ ...fixtures[0], upiId: '' }, 'Asha'), null);
  assert.equal(makePaymentLink({ ...fixtures[0], upiName: '' }, 'Asha'), null);
  assert.equal(makePaymentLink({ ...fixtures[0], bookingFee: 0 }, 'Asha'), null);
  assert.deepEqual(services.map((service) => service.id), ['fabrication', 'electrical', 'technology']);
});

test('name is safely encoded in the payment note', () => {
  const link = new URL(makePaymentLink(fixtures[1], 'Asha & 李'));
  assert.equal(link.searchParams.get('tn'), 'Hospet Company - Electrical - Asha & 李');
  assert.equal(link.searchParams.get('pa'), 'electrical@example');
});

test('phone links accept formatted phone numbers and reject invalid values', () => {
  assert.equal(telephoneLink('+91 98765-43210'), 'tel:+919876543210');
  assert.equal(telephoneLink(''), null);
  assert.equal(telephoneLink('javascript:alert(1)'), null);
});

test('custom QR images are selected per service and duplicate files fail closed', () => {
  const images = {
    './qr-images/fabrication.jpg': '/assets/fabrication.jpg',
    './qr-images/technology.png': '/assets/technology.png',
  };
  assert.equal(serviceQrImage(images, 'fabrication'), '/assets/fabrication.jpg');
  assert.equal(serviceQrImage(images, 'technology'), '/assets/technology.png');
  assert.equal(serviceQrImage(images, 'electrical'), null);
  assert.throws(() => serviceQrImage({ ...images, './qr-images/technology.webp': '/assets/old.webp' }, 'technology'));
});

test('iOS payment links preserve the service, amount and customer note', () => {
  for (const [app, prefix] of [['phonepe', 'phonepe://pay?'], ['googlepay', 'gpay://upi/pay?']]) {
    for (const service of fixtures) {
      const link = makeAppPaymentLink(service, 'Asha & 李', app);
      const original = makePaymentLink(service, 'Asha & 李');
      assert.equal(link, prefix + original.slice('upi://pay?'.length));
    }
  }
  assert.equal(makeAppPaymentLink(fixtures[0], ' ', 'phonepe'), null);
  assert.equal(makeAppPaymentLink({ ...fixtures[0], upiId: '' }, 'Asha', 'googlepay'), null);
  assert.equal(makeAppPaymentLink(fixtures[0], 'Asha', 'unknown'), null);
});

test('payment notes use the displayed service name', () => {
  for (const service of services) {
    const readyService = { ...service, upiId: 'test@example', upiName: 'Test', bookingFee: 100 };
    const link = new URL(makePaymentLink(readyService, 'Asha'));
    assert.equal(link.searchParams.get('tn'), `Hospet Company - ${translations.en[service.id]} - Asha`);
  }
});

test('the electrical shop is separate from bookable services', () => {
  assert.equal(services.includes(electricalShop), false);
  assert.equal(paymentReady(electricalShop), false);
  assert.equal(makePaymentLink(electricalShop, 'Asha'), null);
});

test('booking fees omit zero paise but retain fractional amounts', () => {
  assert.equal(formatBookingFee(149), '₹149');
  assert.equal(formatBookingFee(149.5), '₹149.50');
  assert.equal(formatBookingFee(1234.25), '₹1,234.25');
  const fee = 149.995;
  const link = new URL(makePaymentLink({ ...fixtures[0], bookingFee: fee }, 'Asha'));
  const displayed = formatBookingFee(fee).replace(/[^0-9.]/g, '');
  assert.equal(Number(displayed), Number(link.searchParams.get('am')));
});
