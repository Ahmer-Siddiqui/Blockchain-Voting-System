class ApiResponse {
  constructor(data, statusCode, message = 'Successfull') {
    this.status = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}

const SuccessHandler = (data, status, res, message = '') => {
  return res.status(status).json(new ApiResponse(data, status, message));
};

export default SuccessHandler;
