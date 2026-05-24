// errorMiddleware.js - Centralized error and 404 handlers.
export const notFoundHandler = (req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.status || 500;
  res.status(statusCode).json({ message: err.message || 'Server error' });
};
