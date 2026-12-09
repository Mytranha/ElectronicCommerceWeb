import { HttpError } from '../utils/http.js';

// Small in-memory fixed-window rate limiter (enough for a single-instance deployment).
export function rateLimit({ windowMs, max, key = (req) => req.ip, message }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const id = key(req);
    const entry = hits.get(id);
    if (!entry || entry.resetAt <= now) {
      hits.set(id, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      return next(new HttpError(429, message || 'Too many requests. Please try again shortly.'));
    }
    next();
  };
}
