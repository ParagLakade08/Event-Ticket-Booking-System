export function notFound(req, res) {
  res.status(404).json({ success: false, message: "Route not found." });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.code === "23505") {
    return res
      .status(409)
      .json({
        success: false,
        message: "A record with this unique value already exists.",
      });
  }
  if (error.name === "ZodError") {
    return res
      .status(400)
      .json({
        success: false,
        message: "Validation failed.",
        errors: error.errors,
      });
  }
  const status = error.status || 500;
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error." : error.message,
  });
}
