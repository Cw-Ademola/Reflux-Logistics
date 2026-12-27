import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Route not found" });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Invalid input", details: err.issues });
    return;
  }
    if (err.name === "MulterError") {
    res.status(400).json({ error: "Upload one file of 5 MB or less" });
    return;
  }
  const status = typeof err.status === "number" ? err.status : 500;
  if (status >= 500) req.log.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong" : err.message });
};