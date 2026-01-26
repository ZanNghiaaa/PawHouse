/**
 * Error Handler Middleware
 * Xử lý lỗi toàn cục
 * Author: Cart Service Team
 */
function errorHandler(err, req, res, next) {
  console.error('[ERROR HANDLER]', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation error',
      details: Object.values(err.errors).map(e => e.message)
    });
  }

  // Mongoose cast error
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid ID format'
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate field value'
    });
  }

  // Default error
  res.status(500).json({
    error: err.message || 'Internal server error'
  });
}

module.exports = {
  errorHandler
};
