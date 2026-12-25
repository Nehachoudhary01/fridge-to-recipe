exports.notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

exports.errorHandler = (err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ message: 'Something went wrong on the server' });
};