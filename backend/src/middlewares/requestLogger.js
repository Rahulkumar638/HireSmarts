
import { performance } from "node:perf_hooks";

export const requestLogger = (req, res, next) => {
  const startTime = performance.now();

  const timestamp = new Date().toISOString();

  const method = req.method;

  // Exclude query parameters from logs
  const path = req.originalUrl.split("?")[0];

  const id = req.requestId;

  res.once("finish", () => {
    const duration = performance.now() - startTime;

    console.log(
      `[${timestamp}] ` +
      `[${id}] ` +
      `${method} ${path} ` +
      `${res.statusCode} ` +
      `${duration.toFixed(2)}ms`
    );
  });

  next();
};
