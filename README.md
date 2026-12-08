# QAFlow – QA Testing Management System

A web-based Quality Assurance Management System designed to organize software testing activities, manage test cases, record test executions, and track software defects in one centralized workspace.

## Overview

QAFlow is a portfolio project developed to demonstrate practical knowledge of Quality Assurance workflows and full-stack web development.

The application provides a centralized platform for managing software testing processes, from test case preparation and execution to bug reporting and dashboard analytics.

## Features

### 1. Dashboard
- Total project statistics
- Total test cases
- Passed, failed, blocked, and not-run test statistics
- Test pass rate calculation
- Bug status statistics
- Recent testing activity

### 2. Project Management
- Create new projects
- View project details
- Update project information
- Delete projects

### 3. Test Case Management
- Create and manage test cases
- Define test descriptions and preconditions
- Document test steps
- Specify expected results
- Set test priorities

### 4. Test Execution
- Execute registered test cases
- Record execution results
- Track Passed, Failed, Blocked, and Not Run statuses
- Store actual results and execution notes
- Review execution history

### 5. Bug Tracking
- Create and manage bug reports
- Define bug severity
- Track bug status
- Document reproduction steps
- Record expected and actual results

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Node.js |
| API | Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |

## Project Structure

```text
QAFlow/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       └── routes/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd QAFlow
```

### 2. Install root dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

Configure your backend environment variables in a `.env` file using `.env.example` as a reference.

Set your PostgreSQL connection string in `DATABASE_URL`.

### 4. Set up the database

```bash
npx prisma migrate deploy
npx prisma generate
```

### 5. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 6. Run the application

Open two terminals.

**Terminal 1 – Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

Open the frontend URL provided by Vite, usually:

```text
http://localhost:5173
```

## API Overview

Base URL:

```text
http://localhost:5000/api/v1
```

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | API health check |
| GET | /projects | Retrieve projects |
| GET | /test-cases | Retrieve test cases |
| GET | /bugs | Retrieve bug reports |
| GET | /dashboard/overview | Retrieve dashboard analytics |

Additional CRUD endpoints are available for supported resources.

## Database

QAFlow uses PostgreSQL to store project information, test cases, test execution records, and bug reports.

Prisma ORM is used for database schema management and application data access.

## Project Purpose

This project was developed as part of a practical portfolio to demonstrate knowledge of:

- Software Testing Life Cycle (STLC)
- Test Case Design
- Test Execution
- Bug Reporting and Tracking
- REST API Integration
- Database Management
- Full-Stack Web Development

## Screenshots

Screenshots of the application will be added here.

## Development Status

The core modules for project management, test case management, test execution, bug tracking, and dashboard analytics have been implemented and tested locally.

Further improvements may include deployment, expanded automated testing, and additional reporting capabilities.

## Author

**Pahala Putra Tambunan**

Computer Technology Graduate  
Institut Teknologi Del

GitHub: YOUR_GITHUB_PROFILE_URL  
LinkedIn: YOUR_LINKEDIN_PROFILE_URL