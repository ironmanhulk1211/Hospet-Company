// Display whole rupee amounts without decimals while preserving paise when present.
export function formatBookingFee(amount) {
  const rounded = Number(amount.toFixed(2));
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
}

export function paymentReady(service) {
  return Boolean(service && typeof service.upiId === 'string' && service.upiId.trim() &&
    typeof service.upiName === 'string' && service.upiName.trim() &&
    Number.isFinite(service.bookingFee) && service.bookingFee > 0);
}

export function makePaymentLink(service, customerName) {
  const name = customerName.trim().replace(/\s+/g, ' ');
  if (!name || !paymentReady(service)) return null;
  const params = new URLSearchParams({
    pa: service.upiId.trim(),
    pn: service.upiName.trim(),
    am: service.bookingFee.toFixed(2),
    cu: 'INR',
    tn: `Hospet Company - ${service.name} - ${name}`,
  });
  return `upi://pay?${params.toString()}`;
}

// Keep the same UPI fields when directing an iPhone user to a specific app.
export function makeAppPaymentLink(service, customerName, app) {
  const uri = makePaymentLink(service, customerName);
  if (!uri) return null;
  const prefix = app === 'phonepe' ? 'phonepe://pay?' : app === 'googlepay' ? 'gpay://upi/pay?' : null;
  return prefix ? prefix + uri.slice('upi://pay?'.length) : null;
}

export function telephoneLink(phone) {
  const normalized = phone.replace(/[\s().-]/g, '');
  return /^\+?[0-9]{6,15}$/.test(normalized) ? `tel:${normalized}` : null;
}

// A single image per service avoids accidentally using an older QR after a file-type change.
export function serviceQrImage(images, serviceId) {
  const matches = ['png', 'jpg', 'jpeg', 'webp'].map((extension) => images[`./qr-images/${serviceId}.${extension}`]).filter(Boolean);
  if (matches.length > 1) throw new Error('More than one QR image for this service');
  return matches[0] || null;
}
