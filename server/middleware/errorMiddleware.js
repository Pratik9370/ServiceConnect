const errorMiddleware = (error, _req, res, _next) => {
  const isMalformedJson = error.type === "entity.parse.failed";
  const statusCode = isMalformedJson
    ? 400
    : Number.isInteger(error.statusCode)
      ? error.statusCode
      : 500;
  const message = isMalformedJson
    ? "Malformed JSON request body."
    : statusCode === 500
      ? "An unexpected error occurred."
      : error.message;

  return res.status(statusCode).json({ message });
};

module.exports = errorMiddleware;
