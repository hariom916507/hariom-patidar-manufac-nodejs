export default function errorMiddleware(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'internal_server_error', message: err.message });
}
