import QRCode from 'qrcode';
import { bookingContact, bookingDetailsError, formatBookingRequest } from './booking.js';
import { electricalShop, services } from './services.js';
import { formatBookingFee, makeAppPaymentLink, makePaymentLink, paymentReady, serviceQrImage, telephoneLink } from './payment.js';
import { translations } from './translations.js';
import './style.css';

const qrImages = import.meta.glob('./qr-images/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' });
const $ = (selector) => document.querySelector(selector);
const cards = [...document.querySelectorAll('.service-card')];
const serviceById = new Map([...services, electricalShop].map((service) => [service.id, service]));
const dialog = $('#booking-dialog');
const bookingForm = $('#booking-form');
const nameInput = $('#customer-name');
const bookingFields = $('#booking-fields');
const bookingInputs = $('#booking-inputs');
const bookingDraft = $('#booking-draft');
const bookingMessage = $('#booking-message');
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let selectedService;
let qrGeneration = 0;
let language = 'en';
let copyStatus = '';
let paymentError = false;

try {
  const savedLanguage = localStorage.getItem('hcompany-language');
  if (Object.hasOwn(translations, savedLanguage)) language = savedLanguage;
} catch { /* The site works without stored preferences. */ }

const t = (key) => translations[language][key];
const serviceName = (service) => t(service.id) || service.name;

function renderCards() {
  cards.forEach((card) => {
    const service = serviceById.get(card.dataset.service);
    if (!service) return;
    const link = telephoneLink(service.phone);
    const call = card.querySelector('.service-call');
    call.hidden = !link;
    if (link) call.href = link;
    else call.removeAttribute('href');
    card.querySelector('.service-call-unavailable').hidden = Boolean(link);
    card.querySelector('.phone-unavailable').hidden = Boolean(link);
    card.querySelector('.service-book').disabled = !bookingContact(service);
    const image = card.querySelector('[data-service-photo]');
    if (service.image) {
      image.src = service.image;
      image.hidden = false;
    } else {
      card.classList.add('no-listing-image');
    }
  });
}

function setLanguage(nextLanguage) {
  if (!Object.hasOwn(translations, nextLanguage)) return;
  language = nextLanguage;
  document.documentElement.lang = language;
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => { element.setAttribute('aria-label', t(element.dataset.i18nAria)); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-alt]').forEach((element) => { element.alt = t(element.dataset.i18nAlt); });
  document.querySelectorAll('[data-language]').forEach((button) => { button.setAttribute('aria-pressed', String(button.dataset.language === language)); });
  if (selectedService) $('#booking-service').textContent = serviceName(selectedService);
  $('#copy-status').textContent = copyStatus ? t(copyStatus) : '';
  if (dialog.open) updatePayment();
  try { localStorage.setItem('hcompany-language', language); } catch { /* Storage is optional. */ }
}

async function updatePayment() {
  const service = selectedService;
  const request = ++qrGeneration;
  const ready = paymentReady(service);
  const uri = makePaymentLink(service, nameInput.value);
  $('#booking-fee').textContent = ready ? formatBookingFee(service.bookingFee) : t('notAvailable');
  $('#payment-unavailable').textContent = t(paymentError ? 'paymentError' : 'paymentUnavailable');
  $('#payment-unavailable').hidden = ready && !paymentError;
  $('#payment-prompt').hidden = !ready || Boolean(uri) || paymentError;
  $('#payment-options').hidden = true;
  bookingFields.hidden = true;
  bookingInputs.disabled = true;
  ['#pay-button', '#pay-phonepe', '#pay-googlepay'].forEach((selector) => $(selector).removeAttribute('href'));
  try {
    const customQr = serviceQrImage(qrImages, service.id);
    $('#name-hint').hidden = Boolean(customQr);
    $('#custom-name-hint').hidden = !customQr;
    $('#custom-qr-hint').hidden = !customQr;
    if (!uri) return;
    const qr = customQr || await QRCode.toDataURL(uri, { width: 360, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#152921', light: '#ffffff' } });
    if (customQr) await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = resolve;
      image.onerror = reject;
      image.src = customQr;
    });
    if (request !== qrGeneration || !dialog.open) return;
    paymentError = false;
    $('#payment-unavailable').hidden = true;
    $('#payment-qr').src = qr;
    $('#upi-id').textContent = service.upiId.trim();
    $('#pay-button').href = uri;
    $('#pay-button').hidden = isIOS;
    $('#ios-pay-options').hidden = !isIOS;
    if (isIOS) {
      $('#pay-phonepe').href = makeAppPaymentLink(service, nameInput.value, 'phonepe');
      $('#pay-googlepay').href = makeAppPaymentLink(service, nameInput.value, 'googlepay');
    }
    $('#payment-options').hidden = false;
    bookingFields.hidden = !bookingContact(service);
    bookingInputs.disabled = bookingFields.hidden;
  } catch {
    if (request !== qrGeneration || !dialog.open) return;
    paymentError = true;
    $('#payment-prompt').hidden = true;
    $('#payment-unavailable').textContent = t('paymentError');
    $('#payment-unavailable').hidden = false;
  }
}

function resetDraft() {
  bookingDraft.hidden = true;
  bookingMessage.value = '';
  $('#send-booking').removeAttribute('href');
  $('#booking-copy-status').textContent = '';
}

renderCards();
if (electricalShop.hours) {
  $('[data-shop-hours]').textContent = electricalShop.hours;
  $('[data-shop-hours]').hidden = false;
}
$('#booking-unavailable-shop').hidden = Boolean(bookingContact(electricalShop));

cards.forEach((card) => card.querySelector('.service-book').addEventListener('click', () => {
  const service = serviceById.get(card.dataset.service);
  if (!bookingContact(service)) return;
  selectedService = service;
  $('#booking-service').textContent = serviceName(selectedService);
  bookingForm.reset();
  resetDraft();
  $('#ios-choices').open = false;
  $('#other-upi-choice').open = false;
  paymentError = false;
  copyStatus = '';
  $('#copy-status').textContent = '';
  dialog.showModal();
  updatePayment();
  nameInput.focus();
}));

bookingForm.addEventListener('input', (event) => {
  if (event.target instanceof HTMLElement && 'setCustomValidity' in event.target) {
    event.target.setCustomValidity('');
  }
  if (!bookingDraft.hidden) resetDraft();
});
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (bookingFields.hidden || !bookingContact(selectedService)) return;
  const details = Object.fromEntries(new FormData(bookingForm));
  const error = bookingDetailsError(details);
  if (error) {
    const empty = ['customerName', 'address', 'issue'].find((key) => !details[key]?.trim());
    const key = error === 'invalidBookingPhone' ? 'customerPhone'
      : error === 'invalidBookingReference' ? 'transactionReference' : empty;
    const field = bookingForm.elements.namedItem(key);
    field.setCustomValidity(t(error));
    field.reportValidity();
    return;
  }
  const request = formatBookingRequest(selectedService, details);
  if (!request) return;
  bookingMessage.value = request.message;
  $('#send-booking').href = request.contact;
  bookingDraft.hidden = false;
  $('#verification-status').focus();
});
$('#copy-booking').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(bookingMessage.value);
    if (!bookingDraft.hidden) $('#booking-copy-status').textContent = t('bookingCopied');
  } catch {
    if (bookingDraft.hidden) return;
    bookingMessage.focus();
    bookingMessage.select();
    $('#booking-copy-status').textContent = t('bookingCopyFailed');
  }
});

document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.language)));
$('#close-booking').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  qrGeneration++;
  bookingForm.reset();
  bookingForm.querySelectorAll('input, textarea').forEach((field) => field.setCustomValidity(''));
  resetDraft();
});
document.addEventListener('touchstart', (event) => {
  if (!(document.activeElement instanceof HTMLInputElement) || !bookingForm.contains(document.activeElement)) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], label')) return;
  document.activeElement.blur();
}, { passive: true });
nameInput.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  nameInput.blur();
});
nameInput.addEventListener('input', () => { copyStatus = ''; $('#copy-status').textContent = ''; paymentError = false; updatePayment(); });
$('#copy-upi').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(selectedService.upiId.trim());
    copyStatus = 'copied';
  } catch {
    copyStatus = 'copyFailed';
  }
  $('#copy-status').textContent = t(copyStatus);
});
setLanguage(language);
