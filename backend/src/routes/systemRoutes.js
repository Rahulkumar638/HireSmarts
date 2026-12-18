
import express from "express";

import {
  APP_NAME,
  NODE_ENV
} from "../config/env.js";

import {
  methodNotAllowed
} from "../utils/routeUtils.js";

const router = express.Router();

// =====================================
// 1. HEALTH CHECK
// =====================================

router.route("/health")
  .get((req, res) => {
    res.status(200).json({
      success: true,
      message: "HireSmarts API is running"
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 2. APPLICATION INFORMATION
// =====================================

router.route("/info")
  .get((req, res) => {

    // Custom response header
    res.set("X-App-Name", APP_NAME);

    res.status(200).json({
      success: true,
      data: {
        name: APP_NAME,
        version: "1.0.0",
        environment: NODE_ENV
      }
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 3. DEVELOPMENT-ONLY DEBUG ROUTE
// =====================================

if (NODE_ENV === "development") {

  router.route("/debug/request")
    .get((req, res) => {
      res.status(200).json({
        success: true,
        data: {
          method: req.method,
          baseUrl: req.baseUrl,
          path: req.path,
          url: req.url,
          originalUrl: req.originalUrl,
          query: req.query
        }
      });
    })
    .all(methodNotAllowed("GET, HEAD"));

}

export default router;
