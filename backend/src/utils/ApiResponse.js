class ApiResponse {
  /**
   * Standard API response envelope.
   * @param {string} message Response summary
   * @param {any} data Payload
   * @param {object|null} pagination Optional pagination metadata
   */
  constructor(message = 'Success', data = null, pagination = null) {
    this.success = true;
    this.message = message;
    this.data = data;
    this.pagination = pagination;
  }
}

/**
 * Send standardized JSON response.
 */
export const sendResponse = (res, statusCode, message, data = null, pagination = null) => {
  return res.status(statusCode).json(new ApiResponse(message, data, pagination));
};

export default ApiResponse;
