import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { config } from '../../config/env.js';
import { signToken, requireAdmin } from '../../middlewares/auth.js';
import { rateLimit } from '../../middlewares/rateLimit.js';
import { asyncHandler, badRequest, unauthorized, HttpError } from '../../utils/http.js';
import { normalizePhone } from '../../utils/validate.js';

const router = Router();

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const otpStore = new Map(); // phone -> { hash, expiresAt, sentAt, attempts }

const hashOtp = (phone, code) => crypto.createHmac('sha256', config.jwtSecret).update(`${phone}:${code}`).digest('hex');

// ---------- Admin ----------
router.post(
  '/admin/login',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many sign-in attempts. Please wait 15 minutes.' }),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) throw badRequest('Username and password are required.');
    const userOk = username === config.adminUsername;
    const passOk = await bcrypt.compare(String(password), config.adminPasswordHash);
    if (!userOk || !passOk) throw unauthorized('Incorrect username or password.');
    const token = signToken({ role: 'admin', username }, '8h');
    res.json({ data: { token, username, expiresIn: 8 * 3600 } });
  })
);

router.get('/admin/me', requireAdmin, (req, res) => {
  res.json({ data: { username: req.admin.username } });
});

// ---------- Customer OTP (SMS simulated in demo mode) ----------
router.post(
  '/otp/request',
  rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }),
  asyncHandler(async (req, res) => {
    const phone = normalizePhone(req.body?.phone);
    const existing = otpStore.get(phone);
    const now = Date.now();
    if (existing && now - existing.sentAt < OTP_RESEND_MS) {
      const wait = Math.ceil((OTP_RESEND_MS - (now - existing.sentAt)) / 1000);
      throw new HttpError(429, `Please wait ${wait}s before requesting a new code.`);
    }
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    otpStore.set(phone, { hash: hashOtp(phone, code), expiresAt: now + OTP_TTL_MS, sentAt: now, attempts: 0 });

    // A real deployment would call an SMS gateway here instead of returning the code.
    res.json({
      data: {
        phone,
        expiresIn: OTP_TTL_MS / 1000,
        ...(config.otpDemoMode ? { demoCode: code } : {}),
      },
    });
  })
);

router.post(
  '/otp/verify',
  asyncHandler(async (req, res) => {
    const phone = normalizePhone(req.body?.phone);
    const code = String(req.body?.code || '').trim();
    const entry = otpStore.get(phone);
    if (!entry || entry.expiresAt < Date.now()) {
      otpStore.delete(phone);
      throw badRequest('The code has expired. Please request a new one.');
    }
    entry.attempts += 1;
    if (entry.attempts > OTP_MAX_ATTEMPTS) {
      otpStore.delete(phone);
      throw new HttpError(429, 'Too many wrong attempts. Please request a new code.');
    }
    if (!/^\d{6}$/.test(code) || hashOtp(phone, code) !== entry.hash) {
      throw badRequest(`Incorrect code. ${OTP_MAX_ATTEMPTS - entry.attempts} attempts left.`);
    }
    otpStore.delete(phone);
    const token = signToken({ role: 'customer', phone }, '7d');
    res.json({ data: { token, phone, expiresIn: 7 * 24 * 3600 } });
  })
);

export default router;
