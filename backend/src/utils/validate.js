import { badRequest } from './http.js';

export const PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
export const TAX_CODE_REGEX = /^\d{10}(-\d{3})?$/;

export function normalizePhone(raw) {
  const phone = String(raw || '').replace(/[\s.-]/g, '');
  if (!PHONE_REGEX.test(phone)) {
    throw badRequest('Please enter a valid Vietnamese mobile number (e.g. 0903123456).');
  }
  return phone.startsWith('+84') ? `0${phone.slice(3)}` : phone;
}

export function cleanText(value, { field, min = 0, max = 500, required = false }) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) {
    if (required) throw badRequest(`${field} is required.`);
    return null;
  }
  if (text.length < min) throw badRequest(`${field} must be at least ${min} characters.`);
  if (text.length > max) throw badRequest(`${field} must be at most ${max} characters.`);
  return text;
}

export function cleanInt(value, { field, min, max, required = false }) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${field} is required.`);
    return undefined;
  }
  const n = Number(value);
  if (!Number.isInteger(n)) throw badRequest(`${field} must be a whole number.`);
  if (min !== undefined && n < min) throw badRequest(`${field} must be at least ${min}.`);
  if (max !== undefined && n > max) throw badRequest(`${field} must be at most ${max}.`);
  return n;
}

export function cleanUrl(value, { field, required = false }) {
  const text = cleanText(value, { field, max: 1000, required });
  if (text === null) return null;
  try {
    const url = new URL(text);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
  } catch {
    throw badRequest(`${field} must be a valid http(s) link.`);
  }
  return text;
}
