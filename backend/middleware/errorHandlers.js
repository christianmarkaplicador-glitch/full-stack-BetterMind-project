function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `No route for ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const payload = {
    error: status === 500 ? 'Internal Server Error' : 'Request Error',
    message: err.message || 'Unexpected error',
  };

  if (err.details) {
    payload.details = err.details;
  }

  res.status(status).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
