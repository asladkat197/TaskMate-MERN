const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

/** Rejects requests whose :id route parameter is not a valid MongoDB ObjectId. */
function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new ApiError(400, `Invalid task ID: ${req.params.id}`));
  }
  return next();
}

module.exports = validateObjectId;
