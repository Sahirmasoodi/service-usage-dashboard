export function apiNotFound(_req, res) {
  res.status(404).json({ error: "Endpoint not found" });
}

export function errorHandler(error, _req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: "Unable to process usage data." });
}
