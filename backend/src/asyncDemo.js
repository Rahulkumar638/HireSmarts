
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

const main = async () => {
  try {
    // Test 1: Fetch all jobs
    console.log("\n1. All jobs:");

    const jobs = await fetchAllJobs();
    console.log(jobs);

    // Test 2: Fetch active jobs
    console.log("\n2. Active jobs:");

    const activeJobs = await fetchActiveJobs();
    console.log(activeJobs);

    // Test 3: Fetch job by ID
    console.log("\n3. Job with ID 1:");

    console.log(await fetchJobById(1));

    // Test 4: Analyze single job
    console.log("\n4. Single job analysis:");

    console.log(
      await analyzeResume(["JavaScript"], 1)
    );

    // Test 5: Analyze multiple jobs
    console.log("\n5. Multiple job analysis:");

    const results = await analyzeMultipleJobs(
      ["React"],
      [1, 2, 3]
    );

    console.log(results);

    // Test 6: Best matching job
    console.log("\n6. Best matching job:");

    console.log(
      await getBestMatchingJob(["React", "CSS"])
    );

    // Test 7: Sequential execution
    console.log("\n7. Sequential execution:");

    console.time("Sequential");

    await fetchJobById(1);
    await fetchJobById(2);
    await fetchJobById(3);

    console.timeEnd("Sequential");

    // Test 8: Concurrent execution
    console.log("\n8. Concurrent execution:");

    console.time("Concurrent");

    await Promise.all([
      fetchJobById(1),
      fetchJobById(2),
      fetchJobById(3)
    ]);

    console.timeEnd("Concurrent");

    // Test 9: Create new job
    console.log("\n9. Create job:");

    const newJob = await saveJob({
      title: "Full Stack Developer",
      company: "HireSmarts",
      salary: 40000,
      skills: ["React", "Node.js", "MongoDB"]
    });

    console.log(newJob);

    // Test 10: Update job
    console.log("\n10. Update job:");

    console.log(
      await updateJobAsync(1, {
        salary: 45000
      })
    );

    // Test 11: Delete job
    console.log("\n11. Delete job:");

    console.log(await deleteJobAsync(2));

    // Test 12: Invalid job ID
    console.log("\n12. Invalid job ID:");

    try {
      await fetchJobById(999);
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Test 13: Empty resume skills
    console.log("\n13. Empty resume skills:");

    try {
      await analyzeResume([], 1);
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Test 14: Invalid salary
    console.log("\n14. Invalid salary:");

    try {
      await saveJob({
        title: "Developer",
        company: "HireSmarts",
        salary: -5000
      });
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Test 15: Update missing job
    console.log("\n15. Update missing job:");

    try {
      await updateJobAsync(999, {
        salary: 45000
      });
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Test 16: Delete missing job
    console.log("\n16. Delete missing job:");

    try {
      await deleteJobAsync(999);
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Test 17: Promise.all rejection
    console.log("\n17. Multiple analysis failure:");

    try {
      await analyzeMultipleJobs(
        ["React"],
        [1, 999, 3]
      );
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Test 18: Invalid salary update
    console.log("\n18. Invalid salary update:");

    try {
      await updateJobAsync(1, {
        salary: -1000
      });
    } catch (error) {
      console.log("Error:", error.message);
    }

    // Final jobs
    console.log("\n19. Final jobs:");

    console.log(await fetchAllJobs());

  } catch (error) {
    console.error("Unexpected error:", error.message);
  } finally {
    console.log("\nAll demo tests finished");
  }
};

console.log("HireSmarts async demo started");

main();

console.log("Main thread is not blocked");
