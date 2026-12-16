import {
  getAllJobs,
  getActiveJobs,
  getJobById,
  filterJobsBySalary,
  getJobTitles,
  createJob
} from "./services/jobService.mjs";

console.log("Total jobs:");
console.log(getAllJobs().length);

console.log("\nActive jobs:");
console.log(getActiveJobs());

console.log("\nJob with ID 2:");
console.log(getJobById(2));

console.log("\nJobs with salary >= 30000:");
console.log(filterJobsBySalary(30000));

console.log("\nJob titles:");
console.log(getJobTitles());

console.log("\nCreating a new job:");

const newJob = createJob({
  title: "Full Stack Developer",
  company: "HireSmarts",
  salary: 40000,
  skills: ["React", "Node.js", "MongoDB"]
});

console.log(newJob);

console.log("\nUpdated total jobs:");
console.log(getAllJobs().length);