# HireSmarts API Documentation

## Overview

HireSmarts provides REST-style HTTP APIs for job management, filtering, sorting and simulated resume matching.

The current implementation uses the native Node.js HTTP module, asynchronous services and temporary in-memory data.

## Base URL

`http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server health |
| GET | `/api/jobs` | Retrieve all jobs |
| GET | `/api/jobs/active` | Retrieve active jobs |
| GET | `/api/jobs/:id` | Retrieve a specific job |
| POST | `/api/jobs` | Create a new job |
| PATCH | `/api/jobs/:id` | Update an existing job |
| DELETE | `/api/jobs/:id` | Delete an existing job |
| POST | `/api/ai/analyze-resume` | Analyze skills against one job |
| POST | `/api/ai/match-jobs` | Analyze skills against multiple jobs |
| POST | `/api/ai/best-match` | Find the highest matching active job |

## Job Filtering and Sorting

The GET `/api/jobs` endpoint supports the following query parameters:

| Parameter | Description | Example |
|---|---|---|
| skill | Filter by required skill | React |
| search | Search by job title | Developer |
| minSalary | Filter by minimum salary | 30000 |
| sort | Sort by salary | salary_asc or salary_desc |

Example request:

`GET /api/jobs?skill=React&minSalary=20000&sort=salary_desc`

Successful response: `200 OK`

```json
{
  "success": true,
  "count": 1,
  "data": [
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

## Create Job

**Method:** POST

**Endpoint:** `/api/jobs`

**Content-Type:** application/json

Request body:

```json
{
  "title": "Full Stack Developer",
  "company": "HireSmarts",
  "salary": 40000,
  "skills": ["React", "Node.js", "MongoDB"]
}
```

Successful response: `201 Created`

```json
{
  "success": true,
  "message": "Job created successfully",
  "data": {
    "id": 4,
    "title": "Full Stack Developer",
    "company": "HireSmarts",
    "salary": 40000,
    "skills": ["React", "Node.js", "MongoDB"],
    "isActive": true
  }
}
```

The response includes a Location header identifying the created resource.

## Update Job

**Method:** PATCH

**Endpoint:** `/api/jobs/1`

Request body:

```json
{
  "salary": 45000
}
```

Allowed update fields:

- title
- company
- salary
- skills
- isActive

Successful response: `200 OK`

The response contains the updated job object.

## Delete Job

**Method:** DELETE

**Endpoint:** `/api/jobs/2`

No request body is required.

Successful response: `200 OK`

The response contains a success message and the deleted job object.

A nonexistent job returns `404 Not Found`.

## Analyze Resume

**Method:** POST

**Endpoint:** `/api/ai/analyze-resume`

Request body:

```json
{
  "resumeSkills": ["JavaScript", "React"],
  "jobId": 1
}
```

Successful response: `200 OK`

```json
{
  "success": true,
  "data": {
    "jobTitle": "Backend Developer",
    "matchScore": 50,
    "matchedSkills": ["JavaScript"],
    "missingSkills": ["Node.js"]
  }
}
```

## Match Multiple Jobs

**Method:** POST

**Endpoint:** `/api/ai/match-jobs`

Request body:

```json
{
  "resumeSkills": ["React", "CSS"],
  "jobIds": [1, 2, 3]
}
```

Successful response: `200 OK`

The response contains the number of results and an array of matching scores, matched skills and missing skills.

Independent matching operations are executed concurrently using Promise.all().

## Best Matching Job

**Method:** POST

**Endpoint:** `/api/ai/best-match`

Request body:

```json
{
  "resumeSkills": ["React", "CSS"]
}
```

Successful response: `200 OK`

```json
{
  "success": true,
  "data": {
    "jobTitle": "Frontend Developer",
    "matchScore": 100,
    "matchedSkills": ["React", "CSS"],
    "missingSkills": []
  }
}
```

Only active jobs are considered for this recommendation.

If no active jobs are available, the API returns `200 OK` with `data: null`.

## HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input or malformed JSON |
| 404 | Resource or endpoint not found |
| 405 | HTTP method not allowed |
| 413 | Request body too large |
| 415 | Unsupported media type |
| 500 | Unexpected server error |

## Error Response Format

```json
{
  "success": false,
  "message": "Job with ID 999 not found"
}
```

## Running the Server

From the project root:

```bash
node backend/src/server.js
```

## API Testing

The endpoints can be tested using Postman or curl.

```bash
curl -i http://localhost:3000/api/health
```

## Current Limitations

- Job data is stored in memory and resets when the server restarts.
- Authentication and authorization are not yet implemented.
- Resume matching uses rule-based skill comparison.
- Actual LLM integration and PDF resume processing are planned for later phases.
- The server is intended for local development and learning.
- JSON request bodies have a 1 MB storage limit.

## Upcoming Improvements

- Express.js server migration
- Modular routing and middleware
- MongoDB integration
- Authentication and role-based authorization
- Resume upload and processing
- Generative AI integration
- Automated API testing
