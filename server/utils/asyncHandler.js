/**
 * Wraps an async route handler so that a rejected promise is passed to next().
 * Without this, Express 4 would not catch errors thrown inside async functions.
 */
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
