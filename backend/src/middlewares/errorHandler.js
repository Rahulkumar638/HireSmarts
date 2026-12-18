
// Existing service validation errors
const validationErrors = new Set([
  "Invalid job data",
  "Invalid job skills",
  "Invalid update data",
  "Invalid salary",
  "Valid resume skills are required",
  "Valid job IDs are required"
]);

export const errorHandler = (err, req, res, next) => {
  // Do not attempt to send a second response
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode ?? err.status;

  let message = err.message;

  // Handle malformed JSON
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  }

  // Handle oversized JSON payloads
  else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body too large";
  }

  // Handle missing jobs from existing services
  else if (
    /^Job with ID \d+ not found$/.test(message)
  ) {
    statusCode = 404;
  }

  // Handle existing service validation errors
  else if (validationErrors.has(message)) {
    statusCode = 400;
  }

  // Validate the HTTP error status
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  // Hide unexpected internal error details
  if (statusCode >= 500) {
    console.error(
      `[${req.requestId ?? "unknown"}]`,
      err
    );

    message = "Internal server error";
  }

  return res.status(statusCode).json({
    success: false,
    message: message || "Request failed"
  });
};
