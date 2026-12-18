# HireSmarts – API Documentation

## 1. Overview

HireSmarts is an AI-powered job portal designed to connect job seekers and recruiters through a centralized platform.

The backend currently provides REST-style APIs for job management, advanced job searching, filtering, sorting, pagination, field projection, and simulated resume-to-job matching.

### Current Development Stage

Phase 2 – Lesson 2: Route Parameters, Query Parameters and Request Body.

### Technology Stack

- JavaScript (ES6+)
- Node.js
- Express.js 5
- ES Modules
- REST APIs
- JSON
- In-memory data storage
- dotenv
- Nodemon
- Postman
- Git and GitHub

---

## 2. Base URL

Development server:

`http://localhost:3000`

API base URL:

`http://localhost:3000/api`

The server port can be configured using environment variables.

---

## 3. API Architecture

The backend follows a modular architecture that separates routing, validation, business logic, and reusable utilities.

**Request flow:**

Client → Express Application → Router → Validation → Service Layer → Data Layer → JSON Response

### Router Configuration

| Router | Base Path | Responsibility |
|---|---|---|
| systemRoutes.js | /api | System information and health checks |
| jobRoutes.js | /api/jobs | Job management and searching |
| aiRoutes.js | /api/ai | Resume analysis and job matching |

---

## 4. Request and Response Format

### Request Content Type

Requests containing JSON data must include:

`Content-Type: application/json`

This applies to POST and PATCH requests that require a JSON payload.

### Successful Response

```json
{
  "success": true,
  "data": {}
}
```

### Successful Collection Response

```json
{
  "success": true,
  "count": 2,
  "data": []
}
```

The count represents the number of records returned. The empty array above is a structural placeholder.

### Error Response

```json
{
  "success": false,
  "message": "Error description"
}
```

---

## 5. API Endpoint Summary

### System APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Check server health |
| GET | /api/info | Retrieve application information |
| GET | /api/debug/request | Inspect incoming request information |

### Job APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/jobs | Retrieve jobs with advanced query options |
| GET | /api/jobs/active | Retrieve active jobs |
| GET | /api/jobs/inactive | Retrieve inactive jobs |
| GET | /api/jobs/skills | Retrieve available job skills |
| GET | /api/jobs/stats | Retrieve job statistics |
| GET | /api/jobs/:id | Retrieve a specific job |
| GET | /api/jobs/:id/skills | Retrieve skills of a specific job |
| POST | /api/jobs | Create a new job |
| PATCH | /api/jobs/:id | Partially update a job |
| DELETE | /api/jobs/:id | Delete a job |

### AI APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/ai/analyze-resume | Analyze resume skills against a job |
| POST | /api/ai/match-jobs | Analyze resume skills against multiple jobs |
| POST | /api/ai/best-match | Find the best matching active job |

Total primary API endpoints: 16.

---

## 6. Job Data Model

The current application stores job records in an in-memory JavaScript array.

### Example Job Object

```json
{
  "id": 1,
  "title": "Backend Developer",
  "company": "Tech Solutions",
  "salary": 30000,
  "skills": [
    "JavaScript",
    "Node.js"
  ],
  "isActive": true
}
```

### Field Definitions

| Field | Data Type | Description |
|---|---|---|
| id | Number | Unique server-generated job identifier |
| title | String | Job title |
| company | String | Company name |
| salary | Number | Offered salary |
| skills | Array of strings | Required technical skills |
| isActive | Boolean | Current job availability |

### Initial Seed Data

| ID | Title | Company | Salary | Skills | Active |
|---|---|---|---:|---|---|
| 1 | Backend Developer | Tech Solutions | 30000 | JavaScript, Node.js | true |
| 2 | Frontend Developer | Web Solutions | 25000 | React, CSS | true |
| 3 | AI Engineer | AI Solutions | 50000 | Python, Generative AI | false |

All response examples in this documentation assume fresh seed data unless otherwise specified.

---

## 7. System APIs

### 7.1 Health Check

**Method:** GET

**Endpoint:** `/api/health`

Checks whether the backend server is running.

**Request:**

```http
GET /api/health
```

**Status Code:** 200 OK

**Example Response:**

```json
{
  "success": true,
  "message": "HireSmarts API is running"
}
```

---

### 7.2 Application Information

**Method:** GET

**Endpoint:** `/api/info`

Returns basic information about the HireSmarts application.

**Request:**

```http
GET /api/info
```

**Expected Status Code:** 200 OK

The response contains application information as configured in systemRoutes.js.

---

### 7.3 Request Debugging

**Method:** GET

**Endpoint:** `/api/debug/request`

Used during development to inspect incoming HTTP request information and understand the Express request object.

**Example Request:**

```http
GET /api/debug/request?source=postman
```

**Expected Status Code:** 200 OK

The exact diagnostic fields depend on the existing systemRoutes.js implementation.

This endpoint is intended for development and should be restricted or removed before production deployment.

---

## 8. Job Management APIs

### 8.1 Get All Jobs

**Method:** GET

**Endpoint:** `/api/jobs`

Retrieves jobs with optional filtering, searching, sorting, pagination, and field projection.

**Request:**

```http
GET /api/jobs
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "count": 3,
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 3,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false,
    "nextPage": null,
    "previousPage": null
  },
  "data": [
    {
      "id": 1,
      "title": "Backend Developer",
      "company": "Tech Solutions",
      "salary": 30000,
      "skills": ["JavaScript", "Node.js"],
      "isActive": true
    },
    {
      "id": 2,
      "title": "Frontend Developer",
      "company": "Web Solutions",
      "salary": 25000,
      "skills": ["React", "CSS"],
      "isActive": true
    },
    {
      "id": 3,
      "title": "AI Engineer",
      "company": "AI Solutions",
      "salary": 50000,
      "skills": ["Python", "Generative AI"],
      "isActive": false
    }
  ]
}
```

---

### 8.2 Get Active Jobs

**Method:** GET

**Endpoint:** `/api/jobs/active`

Retrieves jobs whose isActive property is true.

**Request:**

```http
GET /api/jobs/active
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Backend Developer",
      "company": "Tech Solutions",
      "salary": 30000,
      "skills": ["JavaScript", "Node.js"],
      "isActive": true
    },
    {
      "id": 2,
      "title": "Frontend Developer",
      "company": "Web Solutions",
      "salary": 25000,
      "skills": ["React", "CSS"],
      "isActive": true
    }
  ]
}
```

---

### 8.3 Get Inactive Jobs

**Method:** GET

**Endpoint:** `/api/jobs/inactive`

Retrieves jobs whose isActive property is false.

**Request:**

```http
GET /api/jobs/inactive
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 3,
      "title": "AI Engineer",
      "company": "AI Solutions",
      "salary": 50000,
      "skills": ["Python", "Generative AI"],
      "isActive": false
    }
  ]
}
```

---

### 8.4 Get Available Skills

**Method:** GET

**Endpoint:** `/api/jobs/skills`

Retrieves distinct skill names from all existing jobs and sorts them alphabetically.

**Request:**

```http
GET /api/jobs/skills
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "count": 6,
  "data": [
    "CSS",
    "Generative AI",
    "JavaScript",
    "Node.js",
    "Python",
    "React"
  ]
}
```

Global skill aggregation currently removes exact duplicates. Case-insensitive deduplication is applied separately to individual job creation and update payloads.

---

### 8.5 Get Job Statistics

**Method:** GET

**Endpoint:** `/api/jobs/stats`

Returns statistical information about all available job records.

**Request:**

```http
GET /api/jobs/stats
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "data": {
    "totalJobs": 3,
    "activeJobs": 2,
    "inactiveJobs": 1,
    "averageSalary": 35000,
    "highestSalary": 50000,
    "lowestSalary": 25000
  }
}
```

If no jobs exist, all statistical values are returned as zero.

---

### 8.6 Get Job by ID

**Method:** GET

**Endpoint:** `/api/jobs/:id`

Retrieves a specific job using its unique identifier.

**Route Parameter:**

| Parameter | Type | Required |
|---|---|---|
| id | Positive safe integer | Yes |

**Request:**

```http
GET /api/jobs/1
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Backend Developer",
    "company": "Tech Solutions",
    "salary": 30000,
    "skills": ["JavaScript", "Node.js"],
    "isActive": true
  }
}
```

**Job Not Found:**

```http
GET /api/jobs/999
```

**Status Code:** 404 Not Found

```json
{
  "success": false,
  "message": "Job with ID 999 not found"
}
```

---

### 8.7 Get Skills of a Specific Job

**Method:** GET

**Endpoint:** `/api/jobs/:id/skills`

Retrieves the required skills of a specific job.

**Request:**

```http
GET /api/jobs/1/skills
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "data": {
    "jobId": 1,
    "title": "Backend Developer",
    "skills": [
      "JavaScript",
      "Node.js"
    ],
    "totalSkills": 2
  }
}
```

---

### 8.8 Create a Job

**Method:** POST

**Endpoint:** `/api/jobs`

Creates a new job record.

**Request Headers:**

```http
Content-Type: application/json
```

**Request Body:**

```json
{
  "title": "Full Stack Developer",
  "company": "HireSmarts",
  "salary": 40000,
  "skills": [
    "React",
    "Node.js",
    "MongoDB"
  ]
}
```

### Request Body Fields

| Field | Type | Required | Validation |
|---|---|---|---|
| title | String | Yes | Non-empty, maximum 100 characters after trimming |
| company | String | Yes | Non-empty, maximum 100 characters after trimming |
| salary | Number | Yes | Finite number greater than zero |
| skills | Array of strings | No | Every skill must be a non-empty string |

The skills field defaults to an empty array.

The id and isActive fields are controlled by the server during creation.

**Status Code:** 201 Created

**Response Header:**

```http
Location: /api/jobs/4
```

**Response:**

```json
{
  "success": true,
  "message": "Job created successfully",
  "data": {
    "id": 4,
    "title": "Full Stack Developer",
    "company": "HireSmarts",
    "salary": 40000,
    "skills": [
      "React",
      "Node.js",
      "MongoDB"
    ],
    "isActive": true
  }
}
```

### Invalid Salary Example

```json
{
  "title": "Developer",
  "company": "HireSmarts",
  "salary": -5000
}
```

**Status Code:** 400 Bad Request

```json
{
  "success": false,
  "message": "Invalid salary"
}
```

---

### 8.9 Update a Job

**Method:** PATCH

**Endpoint:** `/api/jobs/:id`

Partially updates an existing job.

Only the supplied fields are modified.

**Request:**

```http
PATCH /api/jobs/1
Content-Type: application/json
```

**Request Body:**

```json
{
  "salary": 45000,
  "skills": [
    "JavaScript",
    "Node.js",
    "Express.js"
  ]
}
```

**Allowed Update Fields:**

| Field | Type |
|---|---|
| title | String |
| company | String |
| salary | Number |
| skills | Array of strings |
| isActive | Boolean |

At least one allowed field must be supplied.

The job identifier cannot be modified.

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "message": "Job updated successfully",
  "data": {
    "id": 1,
    "title": "Backend Developer",
    "company": "Tech Solutions",
    "salary": 45000,
    "skills": [
      "JavaScript",
      "Node.js",
      "Express.js"
    ],
    "isActive": true
  }
}
```

### Deactivate a Job

```http
PATCH /api/jobs/1
```

```json
{
  "isActive": false
}
```

### Reactivate a Job

```http
PATCH /api/jobs/1
```

```json
{
  "isActive": true
}
```

### Invalid Update Example

```json
{
  "id": 999
}
```

**Status Code:** 400 Bad Request

```json
{
  "success": false,
  "message": "Invalid update field"
}
```

---

### 8.10 Delete a Job

**Method:** DELETE

**Endpoint:** `/api/jobs/:id`

Deletes an existing job from the in-memory collection.

**Request:**

```http
DELETE /api/jobs/2
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "message": "Job deleted successfully",
  "data": {
    "id": 2,
    "title": "Frontend Developer",
    "company": "Web Solutions",
    "salary": 25000,
    "skills": ["React", "CSS"],
    "isActive": true
  }
}
```

Deleting the same job again returns 404 Not Found.

---

## 9. Advanced Job Query Parameters

All advanced query parameters are supported by:

`GET /api/jobs`

### Supported Query Parameters

| Parameter | Type | Description | Default |
|---|---|---|---|
| skill | String | Single skill filtering | None |
| skills | Comma-separated string | Multiple skill filtering | None |
| match | String | all or any | all |
| search | String | Partial job title search | None |
| company | String | Exact company name matching | None |
| minSalary | Number | Minimum salary | None |
| maxSalary | Number | Maximum salary | None |
| isActive | Boolean string | Active or inactive status | All |
| sort | String | Sorting option | Existing order |
| page | Integer | Requested page | 1 |
| limit | Integer | Records per page | 10 |
| fields | Comma-separated string | Response field projection | All fields |

Query parameters are received as strings and converted into their appropriate data types after validation.

---

### 9.1 Single Skill Filtering

```http
GET /api/jobs?skill=React
```

Returns jobs containing React as a required skill.

Skill matching is case-insensitive.

```http
GET /api/jobs?skill=react
```

Both requests produce equivalent results.

---

### 9.2 Multiple Skills Filtering

```http
GET /api/jobs?skills=React,Node.js
```

Returns jobs containing all requested skills by default.

Multiple skill values are:

- Split using commas.
- Trimmed to remove surrounding whitespace.
- Converted to lowercase for matching.
- Deduplicated.
- Validated to reject empty entries.

---

### 9.3 Skill Matching Modes

Two matching modes are supported.

| Mode | Description |
|---|---|
| all | Job must contain every requested skill |
| any | Job must contain at least one requested skill |

**Match All Skills:**

```http
GET /api/jobs?skills=React,Node.js&match=all
```

With the original seed data, no jobs match both skills.

**Match Any Skill:**

```http
GET /api/jobs?skills=React,Node.js&match=any
```

With the original seed data, the following jobs match:

- Backend Developer
- Frontend Developer

The default matching mode is all.

When both skill and skills parameters are supplied, both filtering conditions must be satisfied.

The match parameter cannot be supplied without the skills parameter.

---

### 9.4 Search by Job Title

```http
GET /api/jobs?search=developer
```

Returns jobs whose titles contain the search term.

Searching is case-insensitive.

---

### 9.5 Filter by Company

```http
GET /api/jobs?company=Tech%20Solutions
```

Returns jobs belonging to Tech Solutions.

Company matching is case-insensitive and uses exact matching after trimming.

---

### 9.6 Filter by Minimum Salary

```http
GET /api/jobs?minSalary=30000
```

Returns jobs with salaries greater than or equal to 30000.

---

### 9.7 Filter by Maximum Salary

```http
GET /api/jobs?maxSalary=30000
```

Returns jobs with salaries less than or equal to 30000.

---

### 9.8 Salary Range Filtering

```http
GET /api/jobs?minSalary=25000&maxSalary=40000
```

Returns jobs within the specified inclusive salary range.

The minimum salary cannot exceed the maximum salary.

---

### 9.9 Filter by Job Status

**Active jobs:**

```http
GET /api/jobs?isActive=true
```

**Inactive jobs:**

```http
GET /api/jobs?isActive=false
```

Only the string values true and false are accepted.

---

### 9.10 Sorting

The following sorting options are supported:

| Value | Description |
|---|---|
| salary_asc | Salary from lowest to highest |
| salary_desc | Salary from highest to lowest |
| title_asc | Job title in ascending alphabetical order |
| title_desc | Job title in descending alphabetical order |

**Examples:**

```http
GET /api/jobs?sort=salary_asc
```

```http
GET /api/jobs?sort=salary_desc
```

```http
GET /api/jobs?sort=title_asc
```

```http
GET /api/jobs?sort=title_desc
```

Sorting is performed without modifying the original job array.

---

## 10. Pagination

Pagination divides matching job records into smaller pages.

### Default Configuration

| Property | Value |
|---|---:|
| Default page | 1 |
| Default limit | 10 |
| Maximum limit | 50 |

### Pagination Formula

```javascript
const offset = (page - 1) * limit;

const totalPages = Math.ceil(
  totalItems / limit
);
```

### Example Request

```http
GET /api/jobs?page=2&limit=2
```

### Response

```json
{
  "success": true,
  "count": 1,
  "pagination": {
    "page": 2,
    "limit": 2,
    "totalItems": 3,
    "totalPages": 2,
    "hasNextPage": false,
    "hasPreviousPage": true,
    "nextPage": null,
    "previousPage": 1
  },
  "data": [
    {
      "id": 3,
      "title": "AI Engineer",
      "company": "AI Solutions",
      "salary": 50000,
      "skills": ["Python", "Generative AI"],
      "isActive": false
    }
  ]
}
```

### Pagination Metadata

| Property | Description |
|---|---|
| page | Requested page number |
| limit | Maximum records per page |
| totalItems | Total matching records before pagination |
| totalPages | Total available pages |
| hasNextPage | Whether a subsequent page exists |
| hasPreviousPage | Whether a previous valid page exists |
| nextPage | Next page number or null |
| previousPage | Previous valid page number or null |

### Out-of-Range Pages

```http
GET /api/jobs?page=999
```

Returns HTTP 200 with an empty data array.

When matching records exist, previousPage points to the last valid page if the requested page exceeds the available range.

### Empty Results

If no matching records exist, totalItems and totalPages are zero, both navigation flags are false, and both navigation page numbers are null.

---

## 11. Field Projection

Field projection allows clients to retrieve only the required job properties.

### Allowed Projection Fields

- id
- title
- company
- salary
- skills
- isActive

### Example Request

```http
GET /api/jobs?fields=id,title,salary
```

### Response

```json
{
  "success": true,
  "count": 3,
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 3,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false,
    "nextPage": null,
    "previousPage": null
  },
  "data": [
    {
      "id": 1,
      "title": "Backend Developer",
      "salary": 30000
    },
    {
      "id": 2,
      "title": "Frontend Developer",
      "salary": 25000
    },
    {
      "id": 3,
      "title": "AI Engineer",
      "salary": 50000
    }
  ]
}
```

### Projection Rules

- Only allowlisted fields can be requested.
- Field names are case-sensitive.
- Duplicate projection fields are removed.
- Empty field entries are rejected.
- Pagination metadata remains unchanged.
- Projection does not modify stored job records.

### Invalid Projection Example

```http
GET /api/jobs?fields=id,password
```

**Status Code:** 400 Bad Request

```json
{
  "success": false,
  "message": "Invalid projection field: password"
}
```

---

## 12. Combined Query Example

Multiple query parameters can be combined in a single request.

```http
GET /api/jobs?skills=React,Node.js&match=any&isActive=true&sort=salary_desc&page=1&limit=1&fields=id,title,salary
```

### Processing Order

1. Validate and convert query parameters.
2. Retrieve job records.
3. Apply filtering conditions.
4. Sort matching jobs.
5. Calculate pagination metadata.
6. Extract the requested page.
7. Apply field projection.
8. Return the JSON response.

### Response

```json
{
  "success": true,
  "count": 1,
  "pagination": {
    "page": 1,
    "limit": 1,
    "totalItems": 2,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPreviousPage": false,
    "nextPage": 2,
    "previousPage": null
  },
  "data": [
    {
      "id": 1,
      "title": "Backend Developer",
      "salary": 30000
    }
  ]
}
```

---

## 13. Request Body Sanitization

Job creation and update requests support data sanitization.

### Whitespace Removal

Leading and trailing whitespace is removed from:

- Job titles
- Company names
- Individual skills

### Case-Insensitive Skill Deduplication

Duplicate skills are removed while preserving the capitalization of the first occurrence.

**Example Input:**

```json
{
  "title": "  Full Stack Developer  ",
  "company": "  HireSmarts  ",
  "salary": 40000,
  "skills": [
    "React",
    "react",
    " REACT ",
    "Node.js",
    "node.js",
    "MongoDB"
  ]
}
```

**Sanitized Data:**

```json
{
  "title": "Full Stack Developer",
  "company": "HireSmarts",
  "salary": 40000,
  "skills": [
    "React",
    "Node.js",
    "MongoDB"
  ]
}
```

This sanitization is applied to both POST and PATCH job requests.

---

## 14. AI Resume Matching APIs

The current AI module uses simulated asynchronous processing and rule-based skill matching.

An actual Large Language Model API has not yet been integrated.

---

### 14.1 Analyze Resume Against a Job

**Method:** POST

**Endpoint:** `/api/ai/analyze-resume`

Compares candidate resume skills against the required skills of a specific job.

**Request Body:**

```json
{
  "resumeSkills": [
    "JavaScript",
    "React"
  ],
  "jobId": 1
}
```

### Request Fields

| Field | Type | Required |
|---|---|---|
| resumeSkills | Non-empty array of strings | Yes |
| jobId | Positive integer | Yes |

### Match Score Calculation

```javascript
const matchScore = Math.round(
  (matchedSkills.length / job.skills.length) * 100
);
```

Jobs without required skills receive a match score of 100 under the current implementation.

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "data": {
    "jobTitle": "Backend Developer",
    "matchScore": 50,
    "matchedSkills": [
      "JavaScript"
    ],
    "missingSkills": [
      "Node.js"
    ]
  }
}
```

---

### 14.2 Match Resume Against Multiple Jobs

**Method:** POST

**Endpoint:** `/api/ai/match-jobs`

Analyzes candidate skills against multiple jobs concurrently using Promise.all().

**Request Body:**

```json
{
  "resumeSkills": [
    "React",
    "CSS"
  ],
  "jobIds": [1, 2, 3]
}
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "jobTitle": "Backend Developer",
      "matchScore": 0,
      "matchedSkills": [],
      "missingSkills": [
        "JavaScript",
        "Node.js"
      ]
    },
    {
      "jobTitle": "Frontend Developer",
      "matchScore": 100,
      "matchedSkills": [
        "React",
        "CSS"
      ],
      "missingSkills": []
    },
    {
      "jobTitle": "AI Engineer",
      "matchScore": 0,
      "matchedSkills": [],
      "missingSkills": [
        "Python",
        "Generative AI"
      ]
    }
  ]
}
```

The results preserve the order of the supplied job IDs.

If a requested job does not exist, the combined analysis fails with an appropriate error response.

---

### 14.3 Get Best Matching Job

**Method:** POST

**Endpoint:** `/api/ai/best-match`

Finds the active job with the highest skill match score.

**Request Body:**

```json
{
  "resumeSkills": [
    "React",
    "CSS"
  ]
}
```

**Status Code:** 200 OK

**Response:**

```json
{
  "success": true,
  "data": {
    "jobTitle": "Frontend Developer",
    "matchScore": 100,
    "matchedSkills": [
      "React",
      "CSS"
    ],
    "missingSkills": []
  }
}
```

Only active jobs are considered.

If multiple jobs have the same highest score, the current implementation selects the first matching job in the evaluated collection.

### No Active Jobs Available

```json
{
  "success": true,
  "message": "No active jobs available",
  "data": null
}
```

**Status Code:** 200 OK

---

## 15. Input Validation Rules

### Route Parameter Validation

Job IDs must be positive safe integers represented using decimal digits.

Examples of invalid job IDs:

- abc
- -1
- 0
- 1.5
- 1e2
- 01
- 0x10

Invalid IDs return HTTP 400.

Valid IDs that do not correspond to an existing job return HTTP 404.

### Query Parameter Validation

- Unknown query parameters are rejected.
- Repeated query parameters are rejected.
- Page and limit must be positive safe integers.
- Limit cannot exceed 50.
- Salary filters must be non-negative finite decimal numbers.
- Minimum salary cannot exceed maximum salary.
- isActive must be true or false.
- Sorting must use a supported option.
- Matching mode must be all or any.
- match requires the skills parameter.
- Empty comma-separated skill and projection entries are rejected.
- Projection fields must belong to the allowed field list.

### Request Body Validation

- Job creation requires title, company, and salary.
- Title and company must be non-empty strings.
- Title and company cannot exceed 100 characters after trimming.
- Salary must be a finite number greater than zero.
- Skills must be an array of non-empty strings.
- An empty job skills array is allowed.
- Resume skills must contain at least one valid skill.
- isActive must be a Boolean when supplied in an update.
- Unknown job creation and update fields are rejected.
- Job identifiers cannot be modified through request bodies.
- Empty job update objects are rejected.

---

## 16. HTTP Status Codes

| Status Code | Description | Usage |
|---|---|---|
| 200 | OK | Successful retrieval, update, deletion, or analysis |
| 201 | Created | Successful job creation |
| 400 | Bad Request | Invalid input or malformed JSON |
| 404 | Not Found | Requested resource or route does not exist |
| 405 | Method Not Allowed | Unsupported HTTP method |
| 413 | Payload Too Large | Request body exceeds the configured size limit |
| 415 | Unsupported Media Type | Unsupported request content type |
| 500 | Internal Server Error | Unexpected server-side failure |

The current JSON request body size limit is 1 MB.

---

## 17. Error Handling

The application uses centralized error handling to provide consistent JSON error responses.

Express 5 automatically forwards rejected promises from asynchronous route handlers to the error-handling middleware.

### Invalid Job ID

```json
{
  "success": false,
  "message": "Invalid job ID"
}
```

### Job Not Found

```json
{
  "success": false,
  "message": "Job with ID 999 not found"
}
```

### Invalid Skill Matching Mode

```json
{
  "success": false,
  "message": "Invalid skill matching mode"
}
```

### Invalid Salary Range

```json
{
  "success": false,
  "message": "minSalary cannot exceed maxSalary"
}
```

### Unsupported HTTP Method

```json
{
  "success": false,
  "message": "Method not allowed"
}
```

Supported methods are communicated through the Allow response header.

### Unknown Route

```json
{
  "success": false,
  "message": "Route not found"
}
```

### Internal Server Error

```json
{
  "success": false,
  "message": "Internal server error"
}
```

Unexpected internal error details should not be exposed to clients.

---

## 18. Running the Backend Locally

### Prerequisites

- Supported Node.js LTS version
- npm
- Git
- Postman or cURL

### Clone the Repository

```bash
git clone https://github.com/Rahulkumar638/HireSmarts.git

cd HireSmarts
```

### Install Dependencies

```bash
cd backend

npm install
```

### Configure Environment Variables

Create a local environment file using the provided example:

```bash
cp .env.example .env
```

Configure the environment variables according to the existing .env.example and env.js files.

The .env file must not be committed to GitHub.

### Start Development Server

```bash
npm run dev
```

### Start Server Without Nodemon

```bash
npm start
```

### Verify Server

```bash
curl -i http://localhost:3000/api/health
```

---

## 19. API Testing Using cURL

Execute these commands while the development server is running.

### Get All Jobs

```bash
curl -i http://localhost:3000/api/jobs
```

### Filter by Single Skill

```bash
curl -i \
'http://localhost:3000/api/jobs?skill=React'
```

### Match All Skills

```bash
curl -i \
'http://localhost:3000/api/jobs?skills=React,Node.js&match=all'
```

### Match Any Skill

```bash
curl -i \
'http://localhost:3000/api/jobs?skills=React,Node.js&match=any'
```

### Test Pagination

```bash
curl -i \
'http://localhost:3000/api/jobs?page=2&limit=2'
```

### Test Field Projection

```bash
curl -i \
'http://localhost:3000/api/jobs?fields=id,title,salary'
```

### Create a Job

```bash
curl -i -X POST \
'http://localhost:3000/api/jobs' \
-H 'Content-Type: application/json' \
-d '{
  "title": "Full Stack Developer",
  "company": "HireSmarts",
  "salary": 40000,
  "skills": ["React", "react", "Node.js"]
}'
```

### Update a Job

```bash
curl -i -X PATCH \
'http://localhost:3000/api/jobs/1' \
-H 'Content-Type: application/json' \
-d '{"salary":45000}'
```

### Analyze Resume

```bash
curl -i -X POST \
'http://localhost:3000/api/ai/analyze-resume' \
-H 'Content-Type: application/json' \
-d '{
  "resumeSkills":["JavaScript","React"],
  "jobId":1
}'
```

### Analyze Multiple Jobs

```bash
curl -i -X POST \
'http://localhost:3000/api/ai/match-jobs' \
-H 'Content-Type: application/json' \
-d '{
  "resumeSkills":["React","CSS"],
  "jobIds":[1,2,3]
}'
```

### Find Best Matching Job

```bash
curl -i -X POST \
'http://localhost:3000/api/ai/best-match' \
-H 'Content-Type: application/json' \
-d '{"resumeSkills":["React","CSS"]}'
```

### Delete a Job

```bash
curl -i -X DELETE \
'http://localhost:3000/api/jobs/4'
```

The delete example assumes the fourth job was created successfully.

---

## 20. Negative API Test Cases

| Test Request | Expected Status | Expected Result |
|---|---:|---|
| GET /api/jobs/abc | 400 | Invalid job ID |
| GET /api/jobs/999 | 404 | Job not found |
| GET /api/jobs?page=0 | 400 | Invalid page |
| GET /api/jobs?limit=51 | 400 | Invalid limit |
| GET /api/jobs?isActive=yes | 400 | Invalid job status |
| GET /api/jobs?sort=random | 400 | Invalid sorting option |
| GET /api/jobs?skills= | 400 | Invalid skills |
| GET /api/jobs?skills=React,,Node.js | 400 | Invalid skills |
| GET /api/jobs?skills=React&match=both | 400 | Invalid skill matching mode |
| GET /api/jobs?match=any | 400 | Missing skills parameter |
| GET /api/jobs?fields=id,password | 400 | Invalid projection field |
| GET /api/jobs?fields=id,,title | 400 | Invalid fields |
| GET /api/jobs?fields= | 400 | Invalid fields |
| GET /api/jobs?page=1&page=2 | 400 | Repeated query parameter |
| GET /api/jobs?unknown=value | 400 | Unknown query parameter |
| GET /api/jobs?minSalary=50000&maxSalary=20000 | 400 | Invalid salary range |
| GET /api/jobs?page=999 | 200 | Empty result array |
| GET /api/jobs?skills=Rust | 200 | Empty result array |
| PUT /api/jobs/1 | 405 | Method not allowed |
| GET /api/unknown | 404 | Route not found |

Additional request body tests should cover:

- Missing required fields.
- Negative salaries.
- Salary supplied as a string.
- Empty skill entries.
- Invalid skill data types.
- Unknown job properties.
- Attempts to modify job IDs.
- Malformed JSON.
- Unsupported content types.
- Oversized JSON payloads.

---

## 21. Regression Testing Checklist

After modifying the backend, verify the following:

- [ ] Health check endpoint works.
- [ ] Application information endpoint works.
- [ ] Request debugging endpoint works.
- [ ] Job listing works.
- [ ] Active job retrieval works.
- [ ] Inactive job retrieval works.
- [ ] Available skills retrieval works.
- [ ] Job statistics work.
- [ ] Individual job retrieval works.
- [ ] Individual job skills retrieval works.
- [ ] Job creation works.
- [ ] Job updates work.
- [ ] Job deletion works.
- [ ] Single skill filtering works.
- [ ] Multiple skills filtering works.
- [ ] All and any matching modes work.
- [ ] Salary range filtering works.
- [ ] Company and title searching work.
- [ ] Sorting works.
- [ ] Pagination works.
- [ ] Pagination navigation metadata is correct.
- [ ] POST skill deduplication works.
- [ ] PATCH skill deduplication works.
- [ ] Field projection works.
- [ ] Single resume analysis works.
- [ ] Multiple job matching works.
- [ ] Best matching job retrieval works.
- [ ] Invalid requests return appropriate errors.
- [ ] Unsupported methods return HTTP 405.
- [ ] Unknown routes return HTTP 404.

---

## 22. Backend Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── env.js
│   ├── data/
│   │   └── jobs.js
│   ├── routes/
│   │   ├── systemRoutes.js
│   │   ├── jobRoutes.js
│   │   └── aiRoutes.js
│   ├── services/
│   │   ├── jobService.js
│   │   ├── asyncJobService.js
│   │   └── aiService.js
│   ├── utils/
│   │   ├── delay.js
│   │   ├── httpUtils.js
│   │   ├── routeUtils.js
│   │   └── pagination.js
│   ├── validators/
│   │   └── jobValidator.js
│   ├── demo.js
│   ├── asyncDemo.js
│   ├── app.js
│   └── server.js
├── .env
├── .env.example
├── package.json
└── package-lock.json
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| app.js | Express application configuration and middleware |
| server.js | Server initialization |
| env.js | Environment configuration |
| systemRoutes.js | System-related endpoints |
| jobRoutes.js | Job-related HTTP endpoints |
| aiRoutes.js | Resume matching endpoints |
| jobService.js | Core job management operations |
| asyncJobService.js | Simulated asynchronous job operations |
| aiService.js | Rule-based resume matching |
| jobValidator.js | Query and request body validation |
| routeUtils.js | Shared route validation and HTTP utilities |
| pagination.js | Reusable pagination logic |
| delay.js | Simulated asynchronous delays |
| httpUtils.js | Legacy native HTTP utilities |
| jobs.js | In-memory seed data |

---

## 23. Current Security Measures

The backend currently implements:

- Request body validation.
- Query parameter validation.
- Strict job ID validation.
- Request field allowlisting.
- Projection field allowlisting.
- JSON request size limits.
- Content-Type validation.
- Centralized error handling.
- Environment variable configuration.
- Basic input normalization.
- Protection against unauthorized job ID assignment.

These measures provide foundational request validation but do not constitute complete production-level security.

Authentication, authorization, rate limiting, and additional security middleware will be introduced in later phases.

---

## 24. Current Limitations

- Data is stored in memory.
- Data modifications are lost when the server restarts.
- MongoDB integration is not yet implemented.
- Authentication and authorization are not implemented.
- Recruiter ownership of job records is not enforced.
- Resume matching uses rule-based skill comparison.
- Actual generative AI APIs are not integrated.
- Resume file uploading is not implemented.
- Pagination operates on in-memory arrays.
- Field projection reduces response data but does not optimize database retrieval.
- The React frontend is not yet integrated.
- Automated integration testing and production deployment are pending.

The current backend is intended for local development and educational purposes.

---

## 25. Planned API Enhancements

Future development will introduce:

- MongoDB and Mongoose integration.
- User registration and login.
- JWT-based authentication.
- Role-based authorization.
- Job seeker profiles.
- Recruiter dashboards.
- Job application management.
- Duplicate application prevention.
- Resume uploading and PDF text extraction.
- Generative AI integration.
- AI-powered resume analysis.
- Resume improvement recommendations.
- AI-generated interview questions.
- Database-level filtering and pagination.
- API security and rate limiting.
- Automated API testing.
- Production deployment.

---

## 26. Development Progress

| Feature | Status |
|---|---|
| Node.js fundamentals | Covered |
| Asynchronous JavaScript | Covered |
| HTTP and REST API fundamentals | Covered |
| Express.js 5 setup | Implemented |
| Environment variables | Implemented |
| Modular routing | Implemented |
| Job CRUD operations | Implemented |
| Route parameter validation | Implemented |
| Query parameter validation | Implemented |
| Request body validation | Implemented |
| Advanced filtering | Implemented |
| Multiple skill filtering | Implemented |
| All and any skill matching | Implemented |
| Sorting | Implemented |
| Pagination | Implemented |
| Pagination navigation | Implemented |
| Field projection | Implemented |
| Case-insensitive skill deduplication | Implemented |
| Simulated resume matching | Implemented |
| Dedicated middleware architecture | Upcoming |
| MVC architecture | Upcoming |
| MongoDB integration | Upcoming |
| Authentication and authorization | Upcoming |
| Actual generative AI integration | Upcoming |
| Frontend development | Upcoming |
| Production deployment | Upcoming |

---

## 27. Repository

GitHub Repository:

https://github.com/Rahulkumar638/HireSmarts

---

## 28. Documentation Version

**Project:** HireSmarts

**Development Phase:** Phase 2 – Express.js and Backend Architecture

**Lesson:** Lesson 2 – Route Parameters, Query Parameters and Request Body

**Documentation Scope:** Phase 2 Lesson 2, including assignment implementation.

This documentation will be updated as new APIs, middleware, database integrations, authentication mechanisms, and AI-powered features are introduced.