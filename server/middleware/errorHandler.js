export function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Default error response
  let status = 500;
  let message = 'Internal server error';

  // Handle specific error types
  if (err.name === 'ValidationError') {
    status = 400;
    message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    status = 401;
    message = 'Unauthorized access';
  } else if (err.code === 'ENOTFOUND') {
    status = 503;
    message = 'External service unavailable';
  }

  res.status(status).json({
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  });
}