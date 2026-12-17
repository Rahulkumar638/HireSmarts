
import http from "node:http";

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

import {
  sendJSON,
  readJSONBody
} from "./utils/httpUtils.js";

const PORT = 3002;

// Helper: Create an HTTP error
const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

// Helper: Extract and validate job ID
const getJobId = (path) => {
  const id = Number(path.split("/")[3]);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw createHttpError(400, "Invalid job ID");
  }

  return id;
};

// Helper: Validate job updates
const validateUpdates = (updates) => {
  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0
  ) {
    throw createHttpError(400, "Invalid update data");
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
    throw createHttpError(400, "Invalid update field");
  }

  for (const field of ["title", "company"]) {
    if (
      Object.hasOwn(updates, field) &&
      (
        typeof updates[field] !== "string" ||
        !updates[field].trim()
      )
    ) {
      throw createHttpError(400, `Invalid ${field}`);
    }
  }

  if (
    Object.hasOwn(updates, "isActive") &&
    typeof updates.isActive !== "boolean"
  ) {
    throw createHttpError(400, "Invalid job status");
  }
};

// Create HTTP server
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(
      req.url,
      `http://localhost:${PORT}`
    );

    const path = url.pathname;
    const method = req.method;

    const isJobIdRoute =
      /^\/api\/jobs\/[^/]+$/.test(path) &&
      path !== "/api/jobs/active";

    console.log(`${method} ${req.url}`);

    // 1. Health check
    if (
      method === "GET" &&
      path === "/api/health"
    ) {
      return sendJSON(res, 200, {
        success: true,
        message: "HireSmarts API is running"
      });
    }

    // 2. Get active jobs
    if (
      method === "GET" &&
      path === "/api/jobs/active"
    ) {
      const jobs = await fetchActiveJobs();

      return sendJSON(res, 200, {
        success: true,
        count: jobs.length,
        data: jobs
      });
    }

    // 3. Get all jobs with filters and sorting
    if (
      method === "GET" &&
      path === "/api/jobs"
    ) {
      let jobs = await fetchAllJobs();

      const skill = url.searchParams.get("skill");
      const search = url.searchParams.get("search");
      const minSalary = url.searchParams.get("minSalary");
      const sort = url.searchParams.get("sort");

      // Filter by skill
      if (skill) {
        jobs = jobs.filter(job =>
          job.skills.some(jobSkill =>
            jobSkill.toLowerCase() ===
            skill.toLowerCase()
          )
        );
      }

      // Search by title
      if (search) {
        jobs = jobs.filter(job =>
          job.title.toLowerCase().includes(
            search.toLowerCase()
          )
        );
      }

      // Filter by minimum salary
      if (minSalary !== null) {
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

        jobs = jobs.filter(job =>
          job.salary >= salary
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
      } else if (sort !== null) {
        throw createHttpError(
          400,
          "Invalid sorting option"
        );
      }

      return sendJSON(res, 200, {
        success: true,
        count: jobs.length,
        data: jobs
      });
    }

    // 4. Get job by ID
    if (method === "GET" && isJobIdRoute) {
      const id = getJobId(path);

      const job = await fetchJobById(id);

      return sendJSON(res, 200, {
        success: true,
        data: job
      });
    }

    // 5. Create a new job
    if (
      method === "POST" &&
      path === "/api/jobs"
    ) {
      const body = await readJSONBody(req);

      const job = await saveJob(body);

      res.setHeader(
        "Location",
        `/api/jobs/${job.id}`
      );

      return sendJSON(res, 201, {
        success: true,
        message: "Job created successfully",
        data: job
      });
    }

    // 6. Update an existing job
    if (method === "PATCH" && isJobIdRoute) {
      const id = getJobId(path);

      const updates = await readJSONBody(req);

      validateUpdates(updates);

      const updatedJob = await updateJobAsync(
        id,
        updates
      );

      return sendJSON(res, 200, {
        success: true,
        message: "Job updated successfully",
        data: updatedJob
      });
    }

    // 7. Delete an existing job
    if (method === "DELETE" && isJobIdRoute) {
      const id = getJobId(path);

      const deletedJob = await deleteJobAsync(id);

      return sendJSON(res, 200, {
        success: true,
        message: "Job deleted successfully",
        data: deletedJob
      });
    }

    // 8. Analyze resume against a single job
    if (
      method === "POST" &&
      path === "/api/ai/analyze-resume"
    ) {
      const body = await readJSONBody(req);

      const { resumeSkills, jobId } = body ?? {};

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

      return sendJSON(res, 200, {
        success: true,
        data: analysis
      });
    }

    // 9. Analyze multiple jobs
    if (
      method === "POST" &&
      path === "/api/ai/match-jobs"
    ) {
      const body = await readJSONBody(req);

      const { resumeSkills, jobIds } = body ?? {};

      const results = await analyzeMultipleJobs(
        resumeSkills,
        jobIds
      );

      return sendJSON(res, 200, {
        success: true,
        count: results.length,
        data: results
      });
    }

    // 10. Find the best matching active job
    if (
      method === "POST" &&
      path === "/api/ai/best-match"
    ) {
      const body = await readJSONBody(req);

      const { resumeSkills } = body ?? {};

      const bestMatch = await getBestMatchingJob(
        resumeSkills
      );

      if (!bestMatch) {
        return sendJSON(res, 200, {
          success: true,
          message: "No active jobs available",
          data: null
        });
      }

      return sendJSON(res, 200, {
        success: true,
        data: bestMatch
      });
    }

    // 11. Handle unsupported HTTP methods
    let allowedMethods;

    if (
      path === "/api/health" ||
      path === "/api/jobs/active"
    ) {
      allowedMethods = "GET";
    } else if (path === "/api/jobs") {
      allowedMethods = "GET, POST";
    } else if (isJobIdRoute) {
      allowedMethods = "GET, PATCH, DELETE";
    } else if (
      [
        "/api/ai/analyze-resume",
        "/api/ai/match-jobs",
        "/api/ai/best-match"
      ].includes(path)
    ) {
      allowedMethods = "POST";
    }

    if (allowedMethods) {
      res.setHeader("Allow", allowedMethods);

      return sendJSON(res, 405, {
        success: false,
        message: "Method not allowed"
      });
    }

    // 12. Handle unknown routes
    return sendJSON(res, 404, {
      success: false,
      message: "Route not found"
    });

  } catch (error) {
    // HTTP request and validation errors
    if ([400, 413, 415].includes(error.statusCode)) {
      return sendJSON(res, error.statusCode, {
        success: false,
        message: error.message
      });
    }

    // Resource not found
    if (
      /^Job with ID \d+ not found$/.test(error.message)
    ) {
      return sendJSON(res, 404, {
        success: false,
        message: error.message
      });
    }

    // Service-level validation errors
    const validationErrors = [
      "Invalid job data",
      "Invalid job skills",
      "Invalid update data",
      "Invalid salary",
      "Valid resume skills are required",
      "Valid job IDs are required"
    ];

    if (validationErrors.includes(error.message)) {
      return sendJSON(res, 400, {
        success: false,
        message: error.message
      });
    }

    // Unexpected server errors
    console.error(error);

    return sendJSON(res, 500, {
      success: false,
      message: "Internal server error"
    });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(
    `HireSmarts server running at http://localhost:${PORT}`
  );
});
