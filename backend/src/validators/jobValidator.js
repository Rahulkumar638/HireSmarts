
import {
  createHttpError,
  validateSkills,
  validateUpdates
} from "../utils/routeUtils.js";

// Validate a positive integer query parameter
const parsePositiveInteger = (
  value,
  field,
  defaultValue,
  maxValue = Number.MAX_SAFE_INTEGER
) => {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    throw createHttpError(400, `Invalid ${field}`);
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number > maxValue
  ) {
    throw createHttpError(400, `Invalid ${field}`);
  }

  return number;
};

// Validate a salary query parameter
const parseSalary = (value, field) => {
  if (value === undefined) {
    return undefined;
  }

  if (
    typeof value !== "string" ||
    !/^\d+(\.\d+)?$/.test(value)
  ) {
    throw createHttpError(400, `Invalid ${field}`);
  }

  const salary = Number(value);

  if (!Number.isFinite(salary) || salary < 0) {
    throw createHttpError(400, `Invalid ${field}`);
  }

  return salary;
};

// Validate and convert job query parameters
export const validateJobQuery = (query) => {
  const allowedFields = [
    "skill",
    "search",
    "company",
    "minSalary",
    "maxSalary",
    "isActive",
    "sort",
    "page",
    "limit"
  ];

  // Reject unknown and repeated parameters
  for (const [key, value] of Object.entries(query)) {
    if (!allowedFields.includes(key)) {
      throw createHttpError(
        400,
        `Unknown query parameter: ${key}`
      );
    }

    if (typeof value !== "string") {
      throw createHttpError(
        400,
        `Invalid query parameter: ${key}`
      );
    }
  }

  const {
    skill,
    search,
    company,
    minSalary,
    maxSalary,
    isActive,
    sort,
    page,
    limit
  } = query;

  const minimum = parseSalary(minSalary, "minSalary");
  const maximum = parseSalary(maxSalary, "maxSalary");

  if (
    minimum !== undefined &&
    maximum !== undefined &&
    minimum > maximum
  ) {
    throw createHttpError(
      400,
      "minSalary cannot exceed maxSalary"
    );
  }

  // Validate boolean query parameter
  let activeStatus;

  if (isActive !== undefined) {
    if (isActive !== "true" && isActive !== "false") {
      throw createHttpError(400, "Invalid job status");
    }

    activeStatus = isActive === "true";
  }

  // Validate sorting option
  const allowedSorts = [
    "salary_asc",
    "salary_desc",
    "title_asc",
    "title_desc"
  ];

  if (
    sort !== undefined &&
    !allowedSorts.includes(sort)
  ) {
    throw createHttpError(400, "Invalid sorting option");
  }

  // Return validated and converted values
  return {
    skill: skill?.trim().toLowerCase(),
    search: search?.trim().toLowerCase(),
    company: company?.trim().toLowerCase(),
    minSalary: minimum,
    maxSalary: maximum,
    isActive: activeStatus,
    sort,
    page: parsePositiveInteger(page, "page", 1),
    limit: parsePositiveInteger(limit, "limit", 10, 50)
  };
};

// Validate job creation body
export const validateCreateJob = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw createHttpError(400, "Invalid job data");
  }

  const allowedFields = [
    "title",
    "company",
    "salary",
    "skills"
  ];

  for (const key of Object.keys(body)) {
    if (!allowedFields.includes(key)) {
      throw createHttpError(
        400,
        `Invalid job field: ${key}`
      );
    }
  }

  const {
    title,
    company,
    salary,
    skills = []
  } = body;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 100
  ) {
    throw createHttpError(400, "Invalid title");
  }

  if (
    typeof company !== "string" ||
    !company.trim() ||
    company.trim().length > 100
  ) {
    throw createHttpError(400, "Invalid company");
  }

  if (!Number.isFinite(salary) || salary <= 0) {
    throw createHttpError(400, "Invalid salary");
  }

  validateSkills(skills);

  // Return sanitized job data
  return {
    title: title.trim(),
    company: company.trim(),
    salary,
    skills: [...new Set(
      skills.map(skill => skill.trim())
    )]
  };
};

// Validate and sanitize partial job updates
export const validateUpdateJob = (body) => {
  validateUpdates(body);

  const updates = { ...body };

  for (const field of ["title", "company"]) {
    if (Object.hasOwn(updates, field)) {
      updates[field] = updates[field].trim();
    }
  }

  if (Object.hasOwn(updates, "skills")) {
    updates.skills = [...new Set(
      updates.skills.map(skill => skill.trim())
    )];
  }

  return updates;
};
