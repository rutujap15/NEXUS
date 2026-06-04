import { validationResult } from 'express-validator';
import { errorResponse } from '../utils/apiResponse.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return errorResponse(
      res,
      400,
      errors
        .array()
        .map((error) => error.msg)
        .join(', '),
      errors.array()
    );
  }

  next();
};
