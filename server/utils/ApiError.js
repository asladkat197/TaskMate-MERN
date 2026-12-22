/**
 * An Error that also carries an HTTP status code and optional field-level details.
 * Controllers and middleware throw it; the central error handler turns it into JSON.
 */
class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = ApiError;
