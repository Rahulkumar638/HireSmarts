
import {
  createHttpError,
  validateSkills,
  validateUpdates
} from "../utils/routeUtils.js";

// Allowed fields for job projection
const JOB_FIELDS = [
  "id",
  "title",
  "company",
  "salary",
  "skills",
  "isActive"
];

// Validate positive integer query parameters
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

// Validate salary query parameters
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

// NEW: Parse comma-separated query values
const parseCommaSeparated = (value, field) => {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw createHttpError(400, `Invalid ${field}`);
  }

  const values = value
    .split(",")
    .map(item => item.trim());

  if (values.some(item => item === "")) {
    throw createHttpError(400, `Invalid ${field}`);
  }

  return values;
};

// NEW: Case-insensitive skill deduplication
const normalizeSkills = (skills) => {
  const seen = new Set();
  const result = [];

  for (const skill of skills) {
    const cleanedSkill = skill.trim();
    const key = cleanedSkill.toLowerCase();

    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleanedSkill);
    }
  }

  return result;
};

// Validate job query parameters
export const validateJobQuery = (query) => {
  const allowedFields = [
    "skill",
    "skills",
    "match",
    "search",
    "company",
    "minSalary",
    "maxSalary",
    "isActive",
    "sort",
    "page",
    "limit",
    "fields"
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
    skills,
    match,
    search,
    company,
    minSalary,
    maxSalary,
    isActive,
    sort,
    page,
    limit,
    fields
  } = query;

  // Validate salary range
  const minimum = parseSalary(
    minSalary,
    "minSalary"
  );

  const maximum = parseSalary(
    maxSalary,
    "maxSalary"
  );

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

  // Validate job status
  let activeStatus;

  if (isActive !== undefined) {
    if (isActive !== "true" && isActive !== "false") {
      throw createHttpError(
        400,
        "Invalid job status"
      );
    }

    activeStatus = isActive === "true";
  }

  // Validate sorting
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
    throw createHttpError(
      400,
      "Invalid sorting option"
    );
  }

  // NEW: Multiple skills validation
  const parsedSkills = parseCommaSeparated(
    skills,
    "skills"
  );

  const requiredSkills = parsedSkills
    ? [...new Set(
        parsedSkills.map(s => s.toLowerCase())
      )]
    : undefined;

  // NEW: Skill matching mode
  const matchMode = match ?? "all";

  if (!["all", "any"].includes(matchMode)) {
    throw createHttpError(
      400,
      "Invalid skill matching mode"
    );
  }

  if (
    match !== undefined &&
    requiredSkills === undefined
  ) {
    throw createHttpError(
      400,
      "match requires the skills parameter"
    );
  }

  // NEW: Field projection validation
  const parsedFields = parseCommaSeparated(
    fields,
    "fields"
  );

  let selectedFields;

  if (parsedFields !== undefined) {
    for (const field of parsedFields) {
      if (!JOB_FIELDS.includes(field)) {
        throw createHttpError(
          400,
          `Invalid projection field: ${field}`
        );
      }
    }

    selectedFields = [...new Set(parsedFields)];
  }

  // Return validated and converted values
  return {
    skill: skill?.trim().toLowerCase(),
    skills: requiredSkills,
    match: matchMode,

    search: search?.trim().toLowerCase(),
    company: company?.trim().toLowerCase(),

    minSalary: minimum,
    maxSalary: maximum,

    isActive: activeStatus,
    sort,

    page: parsePositiveInteger(
      page,
      "page",
      1
    ),

    limit: parsePositiveInteger(
      limit,
      "limit",
      10,
      50
    ),

    fields: selectedFields
  };
};

// Validate job creation body
export const validateCreateJob = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw createHttpError(
      400,
      "Invalid job data"
    );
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

  return {
    title: title.trim(),
    company: company.trim(),
    salary,

    // UPDATED
    skills: normalizeSkills(skills)
  };
};

// Validate partial job updates
export const validateUpdateJob = (body) => {
  validateUpdates(body);

  const updates = { ...body };

  for (const field of ["title", "company"]) {
    if (Object.hasOwn(updates, field)) {
      updates[field] = updates[field].trim();
    }
  }

  if (Object.hasOwn(updates, "skills")) {
    // UPDATED
    updates.skills = normalizeSkills(
      updates.skills
    );
  }

  return updates;
};
