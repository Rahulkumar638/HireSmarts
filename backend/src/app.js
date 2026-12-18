
import express from "express";

import {
  APP_NAME,
  NODE_ENV
} from "./config/env.js";

import {
  fetchAllJobs,
  fetchActiveJobs,
  fetchJobById,
  saveJob,
  updateJobAsync,
  deleteJobAsync
} from "./services/asyncJobService.js";

import {
  analyzeResume,
  analyzeMultipleJobs,
  getBestMatchingJob
} from "./services/aiService.js";

const app = express();

// =====================================
// 1. GLOBAL MIDDLEWARE
// =====================================

// Request timestamp and response-time logging
app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  console.log(
    `[${timestamp}] ${req.method} ${req.originalUrl}`
  );

  res.on("finish", () => {
    const duration = Date.now() - start;

    console.log(
      `${req.method} ${req.originalUrl} - ` +
      `${res.statusCode} - ${duration}ms`
    );
  });

  next();
});

// Parse incoming JSON
app.use(express.json({ limit: "1mb" }));

// =====================================
// 2. HELPER FUNCTIONS
// =====================================

// Create custom HTTP error
const createHttpError = (statusCode, message) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Validate job ID
const getJobId = (value) => {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw createHttpError(400, "Invalid job ID");
  }

  return id;
};

// Require JSON content type
const requireJSON = (req, res, next) => {
  if (!req.is("application/json")) {
    return next(
      createHttpError(
        415,
        "Content-Type must be application/json"
      )
    );
  }

  next();
};

// Validate skills
const validateSkills = (skills) => {
  if (
    !Array.isArray(skills) ||
    !skills.every(
      skill =>
        typeof skill === "string" &&
        skill.trim()
    )
  ) {
    throw createHttpError(400, "Invalid job skills");
  }
};

// Validate resume skills
const validateResumeSkills = (skills) => {
  if (
    !Array.isArray(skills) ||
    skills.length === 0 ||
    !skills.every(
      skill =>
        typeof skill === "string" &&
        skill.trim()
    )
  ) {
    throw createHttpError(
      400,
      "Valid resume skills are required"
    );
  }
};

// Validate job updates
const validateUpdates = (updates) => {
  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0
  ) {
    throw createHttpError(
      400,
      "Invalid update data"
    );
  }

  const allowedFields = [
    "title",
    "company",
    "salary",
    "skills",
    "isActive"
  ];

  const isValid = Object.keys(updates).every(
    key => allowedFields.includes(key)
  );

  if (!isValid) {
    throw createHttpError(
      400,
      "Invalid update field"
    );
  }

  for (const field of ["title", "company"]) {
    if (
      Object.hasOwn(updates, field) &&
      (
        typeof updates[field] !== "string" ||
        !updates[field].trim()
      )
    ) {
      throw createHttpError(
        400,
        `Invalid ${field}`
      );
    }
  }

  if (
    Object.hasOwn(updates, "salary") &&
    (
      !Number.isFinite(updates.salary) ||
      updates.salary <= 0
    )
  ) {
    throw createHttpError(400, "Invalid salary");
  }

  if (
    Object.hasOwn(updates, "isActive") &&
    typeof updates.isActive !== "boolean"
  ) {
    throw createHttpError(
      400,
      "Invalid job status"
    );
  }

  if (Object.hasOwn(updates, "skills")) {
    validateSkills(updates.skills);
  }
};

// Handle unsupported HTTP methods
const methodNotAllowed = (methods) => {
  return (req, res) => {
    res.set("Allow", methods);

    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  };
};

// =====================================
// 3. SYSTEM ROUTES
// =====================================

// GET /api/health
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "HireSmarts API is running"
  });
});

app.all(
  "/api/health",
  methodNotAllowed("GET, HEAD")
);

// GET /api/info - NEW
app.get("/api/info", (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      name: APP_NAME,
      version: "1.0.0",
      environment: NODE_ENV
    }
  });
});

app.all(
  "/api/info",
  methodNotAllowed("GET, HEAD")
);

// =====================================
// 4. JOB ROUTES
// =====================================

// GET /api/jobs/active
app.get("/api/jobs/active", async (req, res) => {
  const jobs = await fetchActiveJobs();

  res.status(200).json({
    success: true,
    count: jobs.length,
    data: jobs
  });
});

app.all(
  "/api/jobs/active",
  methodNotAllowed("GET, HEAD")
);

// GET /api/jobs/stats - NEW
app.get("/api/jobs/stats", async (req, res) => {
  const jobs = await fetchAllJobs();

  const totalJobs = jobs.length;

  const activeJobs = jobs.filter(
    job => job.isActive
  ).length;

  const inactiveJobs = totalJobs - activeJobs;

  const salaries = jobs.map(job => job.salary);

  const totalSalary = salaries.reduce(
    (total, salary) => total + salary,
    0
  );

  const averageSalary =
    totalJobs === 0 ? 0 : totalSalary / totalJobs;

  const highestSalary =
    totalJobs === 0 ? 0 : Math.max(...salaries);

  const lowestSalary =
    totalJobs === 0 ? 0 : Math.min(...salaries);

  res.status(200).json({
    success: true,
    data: {
      totalJobs,
      activeJobs,
      inactiveJobs,
      averageSalary,
      highestSalary,
      lowestSalary
    }
  });
});

app.all(
  "/api/jobs/stats",
  methodNotAllowed("GET, HEAD")
);

// GET /api/jobs
app.get("/api/jobs", async (req, res) => {
  let jobs = await fetchAllJobs();

  const {
    skill,
    search,
    minSalary,
    sort,
    company
  } = req.query;

  // Validate query parameter types
  for (const value of [
    skill,
    search,
    minSalary,
    sort,
    company
  ]) {
    if (
      value !== undefined &&
      typeof value !== "string"
    ) {
      throw createHttpError(
        400,
        "Invalid query parameter"
      );
    }
  }

  // Filter by skill
  if (skill) {
    jobs = jobs.filter(job =>
      job.skills.some(jobSkill =>
        jobSkill.toLowerCase() ===
        skill.trim().toLowerCase()
      )
    );
  }

  // Search by title
  if (search) {
    jobs = jobs.filter(job =>
      job.title.toLowerCase().includes(
        search.trim().toLowerCase()
      )
    );
  }

  // Filter by company - NEW
  if (company?.trim()) {
    jobs = jobs.filter(job =>
      job.company.toLowerCase() ===
      company.trim().toLowerCase()
    );
  }

  // Filter by minimum salary
  if (minSalary !== undefined) {
    const salary = Number(minSalary);

    if (
      !minSalary.trim() ||
      !Number.isFinite(salary) ||
      salary < 0
    ) {
      throw createHttpError(
        400,
        "Invalid minimum salary"
      );
    }

    jobs = jobs.filter(
      job => job.salary >= salary
    );
  }

  // Sort by salary
  if (sort === "salary_asc") {
    jobs = [...jobs].sort(
      (a, b) => a.salary - b.salary
    );
  } else if (sort === "salary_desc") {
    jobs = [...jobs].sort(
      (a, b) => b.salary - a.salary
    );
  } else if (sort !== undefined) {
    throw createHttpError(
      400,
      "Invalid sorting option"
    );
  }

  res.status(200).json({
    success: true,
    count: jobs.length,
    data: jobs
  });
});

// POST /api/jobs
app.post("/api/jobs", requireJSON, async (req, res) => {
  const jobData = req.body;

  if (
    !jobData ||
    typeof jobData !== "object" ||
    Array.isArray(jobData)
  ) {
    throw createHttpError(400, "Invalid job data");
  }

  if (Object.hasOwn(jobData, "skills")) {
    validateSkills(jobData.skills);
  }

  const job = await saveJob(jobData);

  res.location(`/api/jobs/${job.id}`);

  res.status(201).json({
    success: true,
    message: "Job created successfully",
    data: job
  });
});

app.all(
  "/api/jobs",
  methodNotAllowed("GET, HEAD, POST")
);

// GET /api/jobs/:id
app.get("/api/jobs/:id", async (req, res) => {
  const id = getJobId(req.params.id);

  const job = await fetchJobById(id);

  res.status(200).json({
    success: true,
    data: job
  });
});

// PATCH /api/jobs/:id
app.patch(
  "/api/jobs/:id",
  requireJSON,
  async (req, res) => {
    const id = getJobId(req.params.id);

    validateUpdates(req.body);

    const updatedJob = await updateJobAsync(
      id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data: updatedJob
    });
  }
);

// DELETE /api/jobs/:id
app.delete("/api/jobs/:id", async (req, res) => {
  const id = getJobId(req.params.id);

  const deletedJob = await deleteJobAsync(id);

  res.status(200).json({
    success: true,
    message: "Job deleted successfully",
    data: deletedJob
  });
});

app.all(
  "/api/jobs/:id",
  methodNotAllowed("GET, HEAD, PATCH, DELETE")
);

// =====================================
// 5. SIMULATED AI ROUTES
// =====================================

// POST /api/ai/analyze-resume
app.post(
  "/api/ai/analyze-resume",
  requireJSON,
  async (req, res) => {
    const { resumeSkills, jobId } = req.body ?? {};

    validateResumeSkills(resumeSkills);

    if (
      !Number.isSafeInteger(jobId) ||
      jobId <= 0
    ) {
      throw createHttpError(
        400,
        "Valid job ID is required"
      );
    }

    const analysis = await analyzeResume(
      resumeSkills,
      jobId
    );

    res.status(200).json({
      success: true,
      data: analysis
    });
  }
);

app.all(
  "/api/ai/analyze-resume",
  methodNotAllowed("POST")
);

// POST /api/ai/match-jobs
app.post(
  "/api/ai/match-jobs",
  requireJSON,
  async (req, res) => {
    const { resumeSkills, jobIds } = req.body ?? {};

    validateResumeSkills(resumeSkills);

    if (
      !Array.isArray(jobIds) ||
      jobIds.length === 0 ||
      !jobIds.every(
        id => Number.isSafeInteger(id) && id > 0
      )
    ) {
      throw createHttpError(
        400,
        "Valid job IDs are required"
      );
    }

    const results = await analyzeMultipleJobs(
      resumeSkills,
      jobIds
    );

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  }
);

app.all(
  "/api/ai/match-jobs",
  methodNotAllowed("POST")
);

// POST /api/ai/best-match
app.post(
  "/api/ai/best-match",
  requireJSON,
  async (req, res) => {
    const { resumeSkills } = req.body ?? {};

    validateResumeSkills(resumeSkills);

    const bestMatch = await getBestMatchingJob(
      resumeSkills
    );

    if (!bestMatch) {
      return res.status(200).json({
        success: true,
        message: "No active jobs available",
        data: null
      });
    }

    res.status(200).json({
      success: true,
      data: bestMatch
    });
  }
);

app.all(
  "/api/ai/best-match",
  methodNotAllowed("POST")
);

// =====================================
// 6. UNKNOWN ROUTE HANDLER
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// =====================================
// 7. CENTRALIZED ERROR HANDLING
// =====================================

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  // Invalid JSON body
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body"
    });
  }

  // Request body exceeds allowed size
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body too large"
    });
  }

  // Custom HTTP errors
  if (
    [400, 404, 413, 415].includes(error.statusCode)
  ) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  // Job not found
  if (
    /^Job with ID \d+ not found$/.test(error.message)
  ) {
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }

  // Existing service validation errors
  const validationErrors = [
    "Invalid job data",
    "Invalid job skills",
    "Invalid update data",
    "Invalid salary",
    "Valid resume skills are required",
    "Valid job IDs are required"
  ];

  if (validationErrors.includes(error.message)) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  // Other request parsing errors
  if (
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return res.status(error.status).json({
      success: false,
      message: "Invalid request"
    });
  }

  // Unexpected server errors
  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

export default app;
