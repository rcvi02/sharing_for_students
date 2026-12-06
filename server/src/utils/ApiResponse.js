export class ApiResponse {
  static success(res, { statusCode = 200, message = 'Success', data = null, pagination = null } = {}) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      pagination,
    });
  }
}
