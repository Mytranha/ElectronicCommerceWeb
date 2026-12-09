import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const isProduction = process.env.NODE_ENV === 'production';

function warn(message) {
  console.warn(`[config] ${message}`);
}

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  jwtSecret = crypto.randomBytes(32).toString('hex');
  warn('JWT_SECRET is not set: using a random secret, so sessions reset when the server restarts.');
}

const adminUsername = process.env.ADMIN_USERNAME || 'admin';
let adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
if (!adminPasswordHash) {
  const plain = process.env.ADMIN_PASSWORD || '123456';
  if (!process.env.ADMIN_PASSWORD) warn('ADMIN_PASSWORD is not set: using the demo password "123456".');
  adminPasswordHash = bcrypt.hashSync(plain, 10);
}

export const config = {
  isProduction,
  port: Number(process.env.PORT || 5000),
  clientUrls: [
    ...new Set(
      [process.env.CLIENT_URL || '', 'http://localhost:5173', 'https://electronic-commerce-web-one.vercel.app']
        .join(',')
        .split(',')
        .map((u) => u.trim().replace(/\/$/, ''))
        .filter(Boolean)
    ),
  ],
  jwtSecret,
  adminUsername,
  adminPasswordHash,
  // In demo mode the OTP is returned to the browser and shown as a simulated SMS.
  otpDemoMode: process.env.OTP_DEMO_MODE !== 'false',
};
