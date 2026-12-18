
# HireSmarts API Documentation

## Overview

HireSmarts is an AI-integrated job portal under
development, built using Node.js, Express 5,
JavaScript ES Modules and modular routing.

## Getting Started

Navigate to the backend directory:

    cd backend
    npm install

Create a local environment file if it does not exist:

    cp .env.example .env

Start the development server:

    npm run dev

Start without nodemon:

    npm start

## Base URL

    http://localhost:3000

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| APP_NAME | HireSmarts | Application name |
| PORT | 3000 | Server port |
| NODE_ENV | development | Application environment |

Never commit the actual .env file.

## Routing Architecture

The application uses three dedicated Express routers:

| Router | Mounting Path | Responsibility |
|--------|---------------|----------------|
| systemRoutes.js | /api | System information and debugging |
| jobRoutes.js | /api/jobs | Job management and skills |
| aiRoutes.js | /api/ai | Simulated resume matching |

Shared route validation and HTTP utilities are
located in src/utils/routeUtils.js.

## System Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Server health check |
| GET | /api/info | Application information |
| GET | /api/debug/request | Development-only request inspection |

The application information endpoint includes
the X-App-Name response header.

The debug endpoint is registered only when
NODE_ENV is development.

Example:

    GET /api/debug/request?source=postman

## Job Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/jobs | Retrieve all jobs |
| GET | /api/jobs/active | Retrieve active jobs |
| GET | /api/jobs/inactive | Retrieve inactive jobs |
| GET | /api/jobs/stats | Retrieve job statistics |
| GET | /api/jobs/skills | Retrieve unique available skills |
| GET | /api/jobs/:id | Retrieve a specific job |
| GET | /api/jobs/:id/skills | Retrieve specific job skills |
| POST | /api/jobs | Create a job |
| PATCH | /api/jobs/:id | Update a job |
| DELETE | /api/jobs/:id | Delete a job |

## Job Query Parameters

| Parameter | Description |
|-----------|-------------|
| skill | Case-insensitive exact skill matching |
| search | Case-insensitive title search |
| company | Case-insensitive exact company matching |
| minSalary | Minimum salary |
| sort | salary_asc or salary_desc |

Example:

    GET /api/jobs?skill=React&sort=salary_desc

Multiple filters can be combined.

## Job Creation Request

    {
      "title": "Full Stack Developer",
      "company": "HireSmarts",
      "salary": 40000,
      "skills": ["React", "Node.js", "MongoDB"]
    }

## Job Update Request

Endpoint:

    PATCH /api/jobs/1

Example body:

    {
      "salary": 45000,
      "isActive": false
    }

Allowed fields:

- title
- company
- salary
- skills
- isActive

## Job Statistics

Endpoint:

    GET /api/jobs/stats

Example response on fresh startup:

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

Statistics include active and inactive jobs.

## Individual Job Skills

Endpoint:

    GET /api/jobs/1/skills

Example response:

    {
      "success": true,
      "data": {
        "jobId": 1,
        "title": "Backend Developer",
        "skills": ["JavaScript", "Node.js"],
        "totalSkills": 2
      }
    }

## Available Skills

Endpoint:

    GET /api/jobs/skills

Example response on fresh startup:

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

Skills are extracted from all current jobs,
deduplicated using Set and sorted alphabetically.

Duplicate detection is case-sensitive.

An empty job collection returns an empty array.

## Simulated AI Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ai/analyze-resume | Match skills against one job |
| POST | /api/ai/match-jobs | Match skills against multiple jobs |
| POST | /api/ai/best-match | Find best matching active job |

Resume analysis request:

    {
      "resumeSkills": ["JavaScript"],
      "jobId": 1
    }

Multiple job matching request:

    {
      "resumeSkills": ["React"],
      "jobIds": [1, 2, 3]
    }

Best match request:

    {
      "resumeSkills": ["React", "CSS"]
    }

## Request Headers

POST and PATCH requests require:

    Content-Type: application/json

Maximum JSON request body size: 1 MB.

## HEAD Requests

GET endpoints also support HEAD requests through
Express's automatic HEAD handling.

Example:

    curl -I http://localhost:3000/api/jobs

HEAD responses contain response headers but
do not contain a response body.

## HTTP Status Codes

| Status | Meaning |
|--------|---------|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 404 | Resource or route not found |
| 405 | Method not allowed |
| 413 | Request body too large |
| 415 | Unsupported media type |
| 500 | Internal server error |

Unsupported methods on known routes return
405 with an Allow response header.

## Request Logging

The server logs:

- Request timestamp in UTC
- HTTP method
- Request URL
- Response status code
- Response duration in milliseconds

## Current Limitations

- Job data is stored in memory.
- Data resets when the server restarts.
- Authentication and authorization are pending.
- Resume matching uses simulated rule-based logic.
- MongoDB and actual LLM integration are pending.
- The server is configured for local development.

## Development Progress

Phase 1: Backend Fundamentals

- Project requirements and architecture
- Essential and asynchronous JavaScript
- HTTP and REST APIs
- Node.js, npm and Express.js
- Environment configuration
- Job statistics and filtering
- Request logging

Phase 2: Express.js and Backend Architecture

Lesson 1:

- Modular Express routers
- Request and response objects
- Route mounting and chaining
- Route ordering
- Development-only debug endpoint
- Active and inactive job retrieval
- Individual and available skills endpoints
- Custom response headers
- HEAD request support
