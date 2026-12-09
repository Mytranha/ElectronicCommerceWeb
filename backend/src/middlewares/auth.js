import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { forbidden, unauthorized } from '../utils/http.js';

export function signToken(payload, expiresIn) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const payload = readToken(req);
  if (!payload) return next(unauthorized('Admin session expired. Please sign in again.'));
  if (payload.role !== 'admin') return next(forbidden('Admin access only.'));
  req.admin = payload;
  next();
}

// Customers prove ownership of a phone number with an OTP and receive a short-lived token.
export function requireCustomer(req, res, next) {
  const payload = readToken(req);
  if (!payload || payload.role !== 'customer') {
    return next(unauthorized('Please verify your phone number first.'));
  }
  req.customer = payload;
  next();
}
