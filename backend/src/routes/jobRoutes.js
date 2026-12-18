
import express from "express";

import {
  fetchAllJobs,
  fetchActiveJobs,
  fetchJobById,
  saveJob,
  updateJobAsync,
  deleteJobAsync
} from "../services/asyncJobService.js";

import {
  getJobId,
  requireJSON,
  methodNotAllowed
} from "../utils/routeUtils.js";

import {
  validateJobQuery,
  validateCreateJob,
  validateUpdateJob
} from "../validators/jobValidator.js";

import {
  paginate
} from "../utils/pagination.js";

const router = express.Router();

// =====================================
// 1. GET ACTIVE JOBS
// =====================================

router.route("/active")
  .get(async (req, res) => {
    const jobs = await fetchActiveJobs();

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 2. GET INACTIVE JOBS
// =====================================

router.route("/inactive")
  .get(async (req, res) => {
    const jobs = await fetchAllJobs();

    const inactiveJobs = jobs.filter(
      job => !job.isActive
    );

    res.status(200).json({
      success: true,
      count: inactiveJobs.length,
      data: inactiveJobs
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 3. GET AVAILABLE SKILLS
// =====================================

router.route("/skills")
  .get(async (req, res) => {
    const jobs = await fetchAllJobs();

    const allSkills = jobs.flatMap(
      job => job.skills
    );

    const uniqueSkills = [...new Set(allSkills)];

    uniqueSkills.sort(
      (a, b) => a.localeCompare(b)
    );

    res.status(200).json({
      success: true,
      count: uniqueSkills.length,
      data: uniqueSkills
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 4. GET JOB STATISTICS
// =====================================

router.route("/stats")
  .get(async (req, res) => {
    const jobs = await fetchAllJobs();

    const totalJobs = jobs.length;

    const activeJobs = jobs.filter(
      job => job.isActive
    ).length;

    const inactiveJobs = totalJobs - activeJobs;

    const salaries = jobs.map(
      job => job.salary
    );

    const totalSalary = salaries.reduce(
      (total, salary) => total + salary,
      0
    );

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        activeJobs,
        inactiveJobs,

        averageSalary:
          totalJobs === 0
            ? 0
            : totalSalary / totalJobs,

        highestSalary:
          totalJobs === 0
            ? 0
            : Math.max(...salaries),

        lowestSalary:
          totalJobs === 0
            ? 0
            : Math.min(...salaries)
      }
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 5. GET ALL JOBS AND CREATE JOB
// =====================================

router.route("/")

  // GET /api/jobs
  .get(async (req, res) => {

    // Step 1: Validate query parameters
    const filters = validateJobQuery(req.query);

    // Step 2: Fetch all jobs
    let jobs = await fetchAllJobs();

    // Step 3: Single skill filtering
    if (filters.skill) {
      jobs = jobs.filter(job =>
        job.skills.some(skill =>
          skill.trim().toLowerCase() ===
          filters.skill
        )
      );
    }

    // NEW: Multiple skills filtering
    if (filters.skills !== undefined) {
      jobs = jobs.filter(job => {

        const jobSkills = job.skills.map(
          skill => skill.trim().toLowerCase()
        );

        const matchesSkill = skill =>
          jobSkills.includes(skill);

        if (filters.match === "any") {
          return filters.skills.some(
            matchesSkill
          );
        }

        return filters.skills.every(
          matchesSkill
        );
      });
    }

    // Title search
    if (filters.search) {
      jobs = jobs.filter(job =>
        job.title.toLowerCase().includes(
          filters.search
        )
      );
    }

    // Company filter
    if (filters.company) {
      jobs = jobs.filter(job =>
        job.company.trim().toLowerCase() ===
        filters.company
      );
    }

    // Minimum salary
    if (filters.minSalary !== undefined) {
      jobs = jobs.filter(job =>
        job.salary >= filters.minSalary
      );
    }

    // Maximum salary
    if (filters.maxSalary !== undefined) {
      jobs = jobs.filter(job =>
        job.salary <= filters.maxSalary
      );
    }

    // Active or inactive jobs
    if (filters.isActive !== undefined) {
      jobs = jobs.filter(job =>
        job.isActive === filters.isActive
      );
    }

    // Step 4: Sorting
    if (filters.sort === "salary_asc") {
      jobs = [...jobs].sort(
        (a, b) => a.salary - b.salary
      );
    }

    else if (filters.sort === "salary_desc") {
      jobs = [...jobs].sort(
        (a, b) => b.salary - a.salary
      );
    }

    else if (filters.sort === "title_asc") {
      jobs = [...jobs].sort(
        (a, b) => a.title.localeCompare(b.title)
      );
    }

    else if (filters.sort === "title_desc") {
      jobs = [...jobs].sort(
        (a, b) => b.title.localeCompare(a.title)
      );
    }

    // Step 5: Pagination
    const result = paginate(
      jobs,
      filters.page,
      filters.limit
    );

    let data = result.data;

    // NEW: Step 6 - Field projection
    if (filters.fields !== undefined) {
      data = data.map(job =>
        Object.fromEntries(
          filters.fields.map(field => [
            field,
            job[field]
          ])
        )
      );
    }

    // Step 7: Send response
    res.status(200).json({
      success: true,
      count: data.length,
      pagination: result.pagination,
      data
    });
  })

  // POST /api/jobs
  .post(requireJSON, async (req, res) => {

    const jobData = validateCreateJob(
      req.body
    );

    const job = await saveJob(jobData);

    res.location(`/api/jobs/${job.id}`);

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      data: job
    });
  })

  .all(methodNotAllowed("GET, HEAD, POST"));

// =====================================
// 6. GET SPECIFIC JOB SKILLS
// =====================================

router.route("/:id/skills")
  .get(async (req, res) => {
    const id = getJobId(req.params.id);

    const job = await fetchJobById(id);

    res.status(200).json({
      success: true,
      data: {
        jobId: job.id,
        title: job.title,
        skills: job.skills,
        totalSkills: job.skills.length
      }
    });
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 7. GET, UPDATE AND DELETE JOB
// =====================================

router.route("/:id")

  // GET /api/jobs/:id
  .get(async (req, res) => {
    const id = getJobId(req.params.id);

    const job = await fetchJobById(id);

    res.status(200).json({
      success: true,
      data: job
    });
  })

  // PATCH /api/jobs/:id
  .patch(requireJSON, async (req, res) => {
    const id = getJobId(req.params.id);

    const updates = validateUpdateJob(
      req.body
    );

    const updatedJob = await updateJobAsync(
      id,
      updates
    );

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data: updatedJob
    });
  })

  // DELETE /api/jobs/:id
  .delete(async (req, res) => {
    const id = getJobId(req.params.id);

    const deletedJob = await deleteJobAsync(id);

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
      data: deletedJob
    });
  })

  .all(
    methodNotAllowed("GET, HEAD, PATCH, DELETE")
  );

export default router;
