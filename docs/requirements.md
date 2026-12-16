
# HireSmarts – Project Requirements

## 1. Project Overview

HireSmarts is an AI-powered job portal that
connects job seekers with recruiters and provides
AI-assisted resume analysis, job matching and
interview preparation.

## 2. Problem Statement

Job seekers often struggle to find suitable jobs,
identify missing skills and improve their resumes.

Recruiters face difficulties in managing job
postings and reviewing multiple applications.

HireSmarts aims to simplify these processes
through a centralized recruitment platform.

## 3. Project Objectives

- Simplify job searching and applications.
- Help recruiters manage job postings.
- Provide AI-assisted resume analysis.
- Identify skill gaps between candidates and jobs.
- Provide personalized interview preparation.

## 4. Target Users

- Job Seekers
- Recruiters

## 5. Functional Requirements

### 5.1 Authentication

- Users can register and log in.
- Users can log out.
- Users can access role-specific features.
- Unauthorized users cannot access protected routes.

### 5.2 Job Seeker Module

- Create and update profiles.
- Upload PDF resumes.
- Browse and search available jobs.
- Filter jobs based on requirements.
- Apply for jobs.
- Track application status.
- Access AI-powered resume analysis.

### 5.3 Recruiter Module

- Create job postings.
- Update existing job postings.
- Delete or deactivate job postings.
- View applicants for their own jobs.
- Shortlist or reject candidates.
- Update application status.

### 5.4 AI Module

- Extract text from uploaded PDF resumes.
- Analyze resume content using an LLM API.
- Generate an estimated resume-job matching score.
- Identify missing skills.
- Generate resume improvement suggestions.
- Generate job-specific interview questions.

AI results will be advisory and will not
automatically reject or select candidates.

## 6. Non-Functional Requirements

### 6.1 Security

- Passwords must be hashed using bcrypt.
- Protected routes must require authentication.
- Role-based authorization must be implemented.
- API keys must be stored in environment variables.
- User inputs must be validated.

### 6.2 Performance

- Database queries should be efficient.
- Job listings should support pagination.
- AI requests should have timeout handling.

### 6.3 Maintainability

- Follow a modular backend architecture.
- Separate routes, controllers and services.
- Use meaningful variable and function names.
- Maintain proper project documentation.

### 6.4 Reliability

- Handle invalid requests gracefully.
- Implement centralized error handling.
- Handle database and AI API failures.

### 6.5 Privacy

- Protect users' personal information.
- Restrict unauthorized access to resumes.
- Inform users before sending resume content
  to external AI services.
- Avoid sending unnecessary personal information
  to the AI provider.

### 6.6 Cost Control

- Implement AI API rate limiting.
- Limit resume file size and input length.
- Prevent unnecessary AI API requests.

## 7. Technology Stack

- React.js
- Tailwind CSS
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Multer
- LLM API
- Git and GitHub
- Postman

## 8. System Architecture

The application will follow a modular monolithic
backend architecture.

The React frontend communicates with the Express
backend through REST APIs.

The backend manages authentication, business
logic, database operations and AI integration.

MongoDB stores users, jobs and applications.

The backend communicates with an external LLM API
to provide AI-powered features.

## 9. MVP Scope

- Authentication and authorization
- User profile management
- Job management
- Job applications
- Resume uploading
- AI resume analysis
- Resume-job matching
- AI interview question generation

## 10. Future Enhancements

- Real-time messaging
- Email notifications
- Advanced job recommendations
- Video interviews
- Admin dashboard

These features are outside the initial MVP scope.
