const { StatusCodes } = require('http-status-codes');

/**
 * Send a standardized success response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Success message
 * @param {Object} data - Response data
 * @param {Array} error - Error array (empty for success)
 */
const sendSuccessResponse = (res, statusCode = StatusCodes.OK, message = 'Success', data = {}, error = []) => {
      return res.status(statusCode).json({
            message,
            success: true,
            data,
            error
      });
};

/**
 * Send a standardized error response
 * @param {Object} res - Express response object
 * @param {Object|AppError} error - Error object or AppError instance
 */
const sendErrorResponse = (res, error) => {
      const statusCode = error.statusCode || error.statuscode || StatusCodes.INTERNAL_SERVER_ERROR;
      const message = error.message || 'Internal Server Error';
      const explanation = error.explanation || [];

      // Log error for debugging (with full stack trace)
      console.error('[ERROR]', message);
      if (error.stack) {
            console.error('[STACK]', error.stack);
      }

      return res.status(statusCode).json({
            message,
            success: false,
            data: {},
            error: Array.isArray(explanation) ? explanation : [explanation]
      });
};

module.exports = {
      sendSuccessResponse,
      sendErrorResponse
};
