
import { delay } from "../utils/delay.js";

import {
  fetchJobById,
  fetchActiveJobs
} from "./asyncJobService.js";

// Reusable resume skills validation
const validateResumeSkills = (resumeSkills) => {
  if (
    !Array.isArray(resumeSkills) ||
    resumeSkills.length === 0 ||
    !resumeSkills.every(skill =>
      typeof skill === "string" && skill.trim()
    )
  ) {
    throw new Error("Valid resume skills are required");
  }
};

// 1. Analyze resume against a single job
export const analyzeResume = async (
  resumeSkills,
  jobId
) => {
  validateResumeSkills(resumeSkills);

  // Fetch job
  const job = await fetchJobById(jobId);

  // Simulate AI processing
  await delay(2000);

  // Normalize candidate skills
  const normalizedSkills = resumeSkills.map(
    skill => skill.trim().toLowerCase()
  );

  // Find matching skills
  const matchedSkills = job.skills.filter(skill =>
    normalizedSkills.includes(
      skill.trim().toLowerCase()
    )
  );

  // Find missing skills
  const missingSkills = job.skills.filter(skill =>
    !normalizedSkills.includes(
      skill.trim().toLowerCase()
    )
  );

  // Calculate matching score
  const matchScore = job.skills.length === 0
    ? 100
    : Math.round(
        (matchedSkills.length / job.skills.length) * 100
      );

  return {
    jobTitle: job.title,
    matchScore,
    matchedSkills,
    missingSkills
  };
};

// 2. Analyze resume against multiple jobs
export const analyzeMultipleJobs = async (
  resumeSkills,
  jobIds
) => {
  validateResumeSkills(resumeSkills);

  if (
    !Array.isArray(jobIds) ||
    !jobIds.every(id => Number.isInteger(id) && id > 0)
  ) {
    throw new Error("Valid job IDs are required");
  }

  const results = await Promise.all(
    jobIds.map(id =>
      analyzeResume(resumeSkills, id)
    )
  );

  return results;
};

// 3. Find the best matching active job
export const getBestMatchingJob = async (
  resumeSkills
) => {
  validateResumeSkills(resumeSkills);

  const jobs = await fetchActiveJobs();

  if (jobs.length === 0) {
    return null;
  }

  const jobIds = jobs.map(job => job.id);

  const results = await analyzeMultipleJobs(
    resumeSkills,
    jobIds
  );

  const bestMatch = results.reduce(
    (best, current) => {
      return current.matchScore > best.matchScore
        ? current
        : best;
    }
  );

  return bestMatch;
};
