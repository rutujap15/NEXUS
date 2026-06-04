export const sendResponse = (res, statusCode, success, data, message) => {
  return res.status(statusCode).json({
    success,
    data,
    message
  });
};

export const successResponse = (res, statusCode, data, message = 'Success') => {
  return sendResponse(res, statusCode, true, data, message);
};

export const errorResponse = (res, statusCode, message = 'Something went wrong', data = null) => {
  return sendResponse(res, statusCode, false, data, message);
};
