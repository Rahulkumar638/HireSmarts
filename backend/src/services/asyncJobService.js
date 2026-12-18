
import { delay } from "../utils/delay.js";

import {
  getAllJobs,
  getActiveJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob
} from "./jobService.js";

// 1. Fetch all jobs
export const fetchAllJobs = async () => {
  await delay(1000);

  return getAllJobs();
};

// 2. Fetch active jobs
export const fetchActiveJobs = async () => {
  await delay(1000);

  return getActiveJobs();
};

// 3. Fetch job by ID
export const fetchJobById = async (id) => {
  await delay(1000);

  const job = getJobById(id);

  if (!job) {
    throw new Error(`Job with ID ${id} not found`);
  }

  return job;
};

// 4. Save new job
export const saveJob = async (jobData) => {
  await delay(1000);

  if (
    typeof jobData?.title !== "string" ||
    !jobData.title.trim() ||
    typeof jobData.company !== "string" ||
    !jobData.company.trim() ||
    !Number.isFinite(jobData.salary) ||
    jobData.salary <= 0
  ) {
    throw new Error("Invalid job data");
  }

  if (
    jobData.skills !== undefined &&
    (
      !Array.isArray(jobData.skills) ||
      !jobData.skills.every(skill =>
        typeof skill === "string" && skill.trim()
      )
    )
  ) {
    throw new Error("Invalid job skills");
  }

  return createJob(jobData);
};

// 5. Update existing job
export const updateJobAsync = async (id, updates) => {
  await delay(1000);

  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates)
  ) {
    throw new Error("Invalid update data");
  }

  if (
    updates.salary !== undefined &&
    (
      !Number.isFinite(updates.salary) ||
      updates.salary <= 0
    )
  ) {
    throw new Error("Invalid salary");
  }

  if (
    updates.skills !== undefined &&
    (
      !Array.isArray(updates.skills) ||
      !updates.skills.every(skill =>
        typeof skill === "string" && skill.trim()
      )
    )
  ) {
    throw new Error("Invalid job skills");
  }

  const updatedJob = updateJob(id, updates);

  if (!updatedJob) {
    throw new Error(`Job with ID ${id} not found`);
  }

  return updatedJob;
};

// 6. Delete existing job
export const deleteJobAsync = async (id) => {
  await delay(1000);

  const deletedJob = deleteJob(id);

  if (!deletedJob) {
    throw new Error(`Job with ID ${id} not found`);
  }

  return deletedJob;
};

