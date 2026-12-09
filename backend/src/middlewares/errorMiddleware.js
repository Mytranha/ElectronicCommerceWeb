export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Invalid JSON body.' } });
  }

  let status = Number.isInteger(err.status) ? err.status : 500;
  let message = err.message || 'Internal server error';

  // Prisma: record not found / unique constraint
  if (err.code === 'P2025') {
    status = 404;
    message = 'Record not found.';
  } else if (err.code === 'P2002') {
    status = 409;
    message = 'A record with the same unique value already exists.';
  }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === 'production') message = 'Internal server error';
  }

  res.status(status).json({ error: { message, ...(err.details ? { details: err.details } : {}) } });
}
