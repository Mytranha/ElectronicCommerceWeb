export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = Number.isInteger(err.status) ? err.status : 500;
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ error: { message: status === 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message || 'Internal server error' } });
}
