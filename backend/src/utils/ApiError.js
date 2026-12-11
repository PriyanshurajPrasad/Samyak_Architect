class ApiError extends Error {
  /**
   * Custom operational API error.
   * @param {number} statusCode HTTP status code
   * @param {string} message Human-readable error message
   * @param {Array} errors Detailed validation or field errors
   */
  constructor(statusCode, message = 'Something went wrong', errors = []) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = Array.isArray(errors) ? errors : [errors];
    this.success = false;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
