/**
 * Custom error class for consistent error handling across the application
 */
class AppError extends Error {
      constructor(name, message, explanation = '', statusCode = 500) {
            super(message);
            this.name = name;
            this.message = message;
            this.explanation = explanation;
            this.statusCode = statusCode;

            // Preserve stack trace for debugging
            Error.captureStackTrace(this, this.constructor);
      }
}

module.exports = AppError;
