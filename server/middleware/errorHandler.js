const ApiError = require('../utils/ApiError');

/** Handles requests that did not match any route. */
function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler. Every error in the app ends up here and is sent
 * back as JSON in the same shape: { success: false, message, errors? }.
 */
// Express recognises an error handler by its four parameters, so `next` must stay.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  if (err.name === 'ValidationError' && err.errors) {
    // Mongoose schema validation failed
    statusCode = 400;
    message = 'Validation failed';
    details = Object.fromEntries(
      Object.entries(err.errors).map(([field, fieldError]) => [field, fieldError.message])
    );
  } else if (err.name === 'CastError') {
    // A value could not be converted, e.g. a malformed ObjectId or date
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.type === 'entity.parse.failed') {
    // express.json() could not parse the request body
    statusCode = 400;
    message = 'Request body must be valid JSON';
  } else if (['MongoServerSelectionError', 'MongoNetworkError', 'MongooseServerSelectionError'].includes(err.name)) {
    statusCode = 503;
    message = 'Database is not available. Please try again shortly.';
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  const body = { success: false, message };
  if (details) body.errors = details;
  // Only expose stack traces during local development.
  if (process.env.NODE_ENV === 'development' && statusCode >= 500) body.stack = err.stack;

  res.status(statusCode).json(body);
}

module.exports = { notFound, errorHandler };
