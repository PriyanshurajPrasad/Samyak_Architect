import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

/**
 * Collect express-validator errors and forward a standardized 422 ApiError.
 */
export const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array({ onlyFirstError: false }).map((err) => ({
    field: err.path || err.param || 'unknown',
    message: err.msg,
  }));

  return next(new ApiError(422, 'Validation failed', formattedErrors));
};

export default validate;
