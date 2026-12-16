import { jobs } from "../data/jobs.mjs";

// Get all jobs
export const getAllJobs = () => {
  return jobs;
};

// Get active jobs
export const getActiveJobs = () => {
  return jobs.filter(job => job.isActive);
};

// Get job by ID
export const getJobById = (id) => {
  return jobs.find(job => job.id === id);
};

// Filter jobs by salary
export const filterJobsBySalary = (minSalary) => {
  return jobs.filter(
    job => job.salary >= minSalary
  );
};

// Get all job titles
export const getJobTitles = () => {
  return jobs.map(job => job.title);
};

// Create a new job
export const createJob = (jobData) => {
  const {
    title,
    company,
    salary,
    skills = []
  } = jobData;

  const newJob = {
    id: Math.max(0, ...jobs.map(job => job.id)) + 1,
    title,
    company,
    salary,
    skills,
    isActive: true
  };

  jobs.push(newJob);

  return newJob;
};

export const searchJobsByTitle = (keyword) => {
  return jobs.filter(job =>
    job.title.toLowerCase().includes(
      keyword.toLowerCase()
    )
  );
};
export const getJobsBySkill = (skill) => {
  return jobs.filter(job =>
    job.skills.some(jobSkill =>
      jobSkill.toLowerCase() === skill.toLowerCase()
    )
  );
};
export const getAverageSalary = () => {
  if (jobs.length === 0) {
    return 0;
  }

  const totalSalary = jobs.reduce(
    (total, job) => total + job.salary,
    0
  );

  return totalSalary / jobs.length;
};
export const updateJob = (id, updates) => {
  const job = jobs.find(job => job.id === id);

  if (!job) {
    return null;
  }

  const {
    title = job.title,
    company = job.company,
    salary = job.salary,
    skills = job.skills,
    isActive = job.isActive
  } = updates;

  const updatedJob = {
    ...job,
    title,
    company,
    salary,
    skills,
    isActive
  };

  const index = jobs.findIndex(
    job => job.id === id
  );

  jobs[index] = updatedJob;

  return updatedJob;
};

export const deleteJob = (id) => {
  const index = jobs.findIndex(
    job => job.id === id
  );

  if (index === -1) {
    return null;
  }

  const deletedJob = jobs.splice(index, 1);

  return deletedJob[0];
};