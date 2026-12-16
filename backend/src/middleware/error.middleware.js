import { AppError } from "../utils/AppError.js";

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let message = "Internal server error";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  } else if (err.code === "23505") {
    statusCode = 409;
    message = "Record already exists";
  } else if (err.code === "23503") {
    statusCode = 409;
    message = "Operation violates a data relationship";
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  return res.status(statusCode).json({
    success: false,
    message
  });
}

/**
 * Understand PostgreSQL error codes
PostgreSQL returns standardized SQLSTATE error codes when database operations fail.
    
  Error code	            Meaning	                        Our HTTP response
    23505	        Unique constraint violation	                409 Conflict
    23503	        Foreign key violation	                    409 Conflict
    23502	        NOT NULL violation	                To be handled as appropriate
    23514	        CHECK constraint violation	        To be handled as appropriate
    42P01	        Table does not exist	            500 Internal Server Error
    28P01	        Invalid password	                Internal connection failure

Mapping database errors to HTTP responses is an application design decision. 
We should not expose raw SQL errors, stack traces or database internals to clients.
 */
