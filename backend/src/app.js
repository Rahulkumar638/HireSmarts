
import express from "express";

// Routers
import systemRoutes from "./routes/systemRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

// Custom middleware
import {
  requestId
} from "./middlewares/requestId.js";

import {
  requestLogger
} from "./middlewares/requestLogger.js";

import {
  notFound
} from "./middlewares/notFound.js";

import {
  errorHandler
} from "./middlewares/errorHandler.js";

const app = express();

// Disable framework identification header
app.disable("x-powered-by");

// =====================================
// 1. GLOBAL MIDDLEWARE
// =====================================

// Generate a unique ID for every request
app.use(requestId);

// Log HTTP requests and response duration
app.use(requestLogger);

// Parse incoming JSON request bodies
app.use(express.json({
  limit: "1mb"
}));

// =====================================
// 2. API ROUTES
// =====================================

app.use("/api", systemRoutes);

app.use("/api/jobs", jobRoutes);

app.use("/api/ai", aiRoutes);

// =====================================
// 3. UNKNOWN ROUTES
// =====================================

app.use(notFound);

// =====================================
// 4. CENTRALIZED ERROR HANDLING
// =====================================

app.use(errorHandler);

export default app;
