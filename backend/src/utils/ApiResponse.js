
class ApiResponse {
  constructor(
    statusCode,
    data,
    message = "Operation completed successfully"
  ) {
    this.statusCode = statusCode;
    this.success = statusCode >= 200 && statusCode < 300;
    this.message = message;
    this.data = data;
  }
}

module.exports = ApiResponse;
