export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
    this.isOperational = true;
  }
}

export function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";

  if (status >= 500) {
    console.error({
      requestId: req.id,
      message: err.message,
      stack: err.stack
    });
  }

  res.status(status).json({
    message: status >= 500 && isProduction ? "Server error" : err.message || "Server error",
    requestId: req.id,
    ...(isProduction ? {} : { stack: err.stack })
  });
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
