const ApiError = require('../utils/ApiError');
const { isDbConnected } = require('../config/db');

/**
 * Returns 503 Service Unavailable if MongoDB is not connected,
 * instead of letting a request hang until Mongoose times out.
 */
function requireDb(req, res, next) {
  if (!isDbConnected()) {
    return next(new ApiError(503, 'Database is not available. Please try again shortly.'));
  }
  return next();
}

module.exports = requireDb;
