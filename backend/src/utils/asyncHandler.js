/**
 * Wraps async route handlers/controllers and forwards rejected promises to Express error middleware.
 * @param {Function} fn Async Express handler
 * @returns {Function}
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
