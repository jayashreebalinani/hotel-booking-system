// Centralized error handler — catches errors thrown by controllers via next(err)
// This avoids repeating try/catch blocks everywhere and keeps responses consistent
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  // Log stack trace in development only to avoid leaking internals in production
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Error] ${status} - ${message}`);
    if (err.stack) console.error(err.stack);
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
