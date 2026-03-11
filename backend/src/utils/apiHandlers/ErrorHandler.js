class ApiError extends Error {
  constructor(statusCode, message = 'Something went wrong', metaData = null, stack = '') {
    super(message);

    this.status = statusCode;
    this.success = statusCode < 400;
    this.metaData = metaData;
    this.data = null;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

const ErrorHandler = (message, statusCode, res, metaData = null, stack = '') => {
  const result = new ApiError(statusCode, message, metaData, stack);
  console.log(result.stack);

  return res.status(result.status).json({
    status: statusCode,
    success: false,
    message: result.message,
    metaData: result.metaData
  });
};
export default ErrorHandler;
