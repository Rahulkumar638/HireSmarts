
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
  createHttpError,
  getJobId,
  requireJSON,
  methodNotAllowed,
  validateSkills,
  validateUpdates
} from "../utils/routeUtils.js";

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
// 2. GET INACTIVE JOBS - NEW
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
// 3. GET ALL AVAILABLE SKILLS - NEW
// =====================================

router.route("/skills")
  .get(async (req, res) => {
    const jobs = await fetchAllJobs();

    const allSkills = jobs.flatMap(
      job => job.skills
    );

    const uniqueSkills = [
      ...new Set(allSkills)
    ];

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

    const inactiveJobs =
      totalJobs - activeJobs;

    const salaries = jobs.map(
      job => job.salary
    );

    const totalSalary = salaries.reduce(
      (total, salary) => total + salary,
      0
    );

    const averageSalary =
      totalJobs === 0
        ? 0
        : totalSalary / totalJobs;

    const highestSalary =
      totalJobs === 0
        ? 0
        : Math.max(...salaries);

    const lowestSalary =
      totalJobs === 0
        ? 0
        : Math.min(...salaries);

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
  })
  .all(methodNotAllowed("GET, HEAD"));

// =====================================
// 5. GET ALL JOBS AND CREATE JOB
// =====================================

router.route("/")

  // GET /api/jobs
  .get(async (req, res) => {
    let jobs = await fetchAllJobs();

    const {
      skill,
      search,
      company,
      minSalary,
      sort
    } = req.query;

    // Validate query parameter types
    for (const value of [
      skill,
      search,
      company,
      minSalary,
      sort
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

    // Filter by company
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
  })

  // POST /api/jobs
  .post(requireJSON, async (req, res) => {
    const jobData = req.body;

    if (
      !jobData ||
      typeof jobData !== "object" ||
      Array.isArray(jobData)
    ) {
      throw createHttpError(
        400,
        "Invalid job data"
      );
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
  })

  .all(methodNotAllowed("GET, HEAD, POST"));

// =====================================
// 6. GET SPECIFIC JOB SKILLS - NEW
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
// 7. GET, UPDATE AND DELETE SPECIFIC JOB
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
