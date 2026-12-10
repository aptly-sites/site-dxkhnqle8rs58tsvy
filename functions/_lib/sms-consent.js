import { UserError } from './http.js';

const REVISION = '2026-12-10';
export function readSmsOptIn(value, phone) {
  if (value === undefined || value === '') return false;
  if (value !== '1') throw new UserError('Check your texting preference.');
  if (!phone || !/^[+()\d\s.\-]{7,32}$/.test(phone) || phone.replace(/\D/g, '').length < 7) {
    throw new UserError('Enter a valid mobile number to opt in to texts, or leave texting unchecked.');
  }
  return true;
}

export function smsConsentNote(optedIn) {
  return optedIn
    ? 'Opted in by the person submitting this website form; disclosure ' + REVISION + '; received ' + new Date().toISOString()
    : 'No SMS opt-in recorded on this submission';
}
