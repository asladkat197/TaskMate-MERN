# TaskMate – Personal Task Manager

TaskMate is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application designed to help users organize and manage their daily tasks. Users can create tasks, assign priorities, set due dates, track progress, and monitor their productivity through an interactive dashboard.

## Table of Contents

1. Project Overview
2. Problem Statement
3. Objectives
4. Features
5. Technology Stack
6. Application Architecture
7. Project Structure
8. Database Schema
9. API Documentation
10. Installation
11. Environment Configuration
12. MongoDB Atlas Setup
13. Local MongoDB Setup
14. Running the Backend
15. Running the Frontend
16. Testing
17. Screenshots
18. AI-Assisted Development Using Code0
19. Known Limitations
20. Future Enhancements

---

## 1. Project Overview

TaskMate is a personal task management application built using the MERN stack. It provides a centralized platform to organize daily activities, prioritize work, and track task completion.

The application consists of two main sections:

- **Dashboard:** Displays total tasks, pending tasks, in-progress tasks, completed tasks, completion percentage, and recently updated tasks.
- **My Tasks:** Allows users to create, edit, delete, search, filter, sort, and update tasks.

The application uses MongoDB to store task information and provides a RESTful API through Express.js and Node.js.

## 2. Problem Statement

Managing daily activities through scattered notes and reminders can make it difficult to prioritize work, track deadlines, and monitor progress.

TaskMate addresses this problem by providing a centralized task management platform where users can organize tasks, assign priorities, monitor their status, and track overall productivity.

## 3. Objectives

- Develop a full-stack task management application using the MERN stack.
- Implement complete CRUD operations for task management.
- Provide priority and status management.
- Allow users to assign optional due dates.
- Display real-time dashboard statistics based on database records.
- Implement search, filtering, and sorting functionality.
- Validate user input on both frontend and backend.
- Maintain a modular and maintainable application structure.

## 4. Features

### Task Management
- Create, view, edit, and delete tasks.
- Assign Low, Medium, or High priority.
- Track Pending, In Progress, and Completed statuses.
- Set optional due dates.
- Automatically maintain creation and update timestamps.
- Highlight overdue tasks.
- Update task status directly from task cards.

### Dashboard
- Display total tasks.
- Display pending, in-progress, and completed task counts.
- Show task completion percentage.
- Visualize task status distribution.
- Display recently updated tasks.

### Search, Filtering, and Sorting
- Search tasks by title.
- Filter tasks by status.
- Filter tasks by priority.
- Sort tasks by newest, oldest, or due date.
- Combine multiple filters.
- Display appropriate empty states when no matching tasks are found.

### User Interface
- Responsive layout for desktop, tablet, and mobile.
- Reusable React components.
- Toast notifications for success and error messages.
- Loading indicators and error handling.
- Confirmation dialog before deleting tasks.
- Form validation and character limits.

### Backend
- RESTful API using Express.js.
- Request validation middleware.
- Mongoose schema validation.
- Centralized error handling.
- ObjectId validation.
- Database connection handling.
- CORS configuration.
- Health-check endpoint.

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js 18, Vite 6, JavaScript, CSS3 |
| HTTP Client | Axios |
| Backend | Node.js, Express.js 4 |
| Database | MongoDB |
| ODM | Mongoose 8 |
| Testing | Jest, Supertest, mongodb-memory-server |
| Development Tools | VS Code, Git, GitHub, Nodemon, Concurrently |
| AI Development Tool | Code0 VS Code extension |

React Router is not used because the application has two main pages managed through application state.

## 6. Application Architecture

```text
+--------------------------+
|      React Frontend      |
|                          |
| Dashboard and Tasks      |
| Components and Hooks     |
| Axios API Services       |
+------------+-------------+
             |
             | HTTP Requests
             | REST API
             v
+--------------------------+
|      Express Backend     |
|                          |
| Routes                   |
| Middleware               |
| Controllers              |
| Validation and Errors    |
+------------+-------------+
             |
             | Mongoose
             v
+--------------------------+
|        MongoDB           |
|                          |
|       Tasks Collection   |
+--------------------------+
```

### Request Flow

1. The user performs an action through the React interface.
2. React components call shared task actions.
3. Axios sends an HTTP request to the Express API.
4. Express routes execute the required middleware.
5. Controllers perform database operations through Mongoose.
6. MongoDB stores or retrieves the requested information.
7. The API returns a JSON response.
8. The frontend updates the interface and displays appropriate feedback.

The backend separates `app.js` from `server.js` so the Express application can be imported by automated tests without starting the production server.

## 7. Project Structure

```text
TaskMate-MERN/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── .env.example
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── CODE0_USAGE_LOG.md
│   ├── DATABASE_SCHEMA.md
│   ├── INTERVIEW_PREPARATION.md
│   ├── PROJECT_OVERVIEW.md
│   └── TESTING_GUIDE.md
│
├── screenshots/
│   ├── dashboard.png
│   ├── tasks.png
│   └── README.md
│
├── .gitignore
├── package.json
└── README.md
```

## 8. Database Schema

**Collection:** `tasks`

The application uses a Mongoose Task model.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Unique task identifier |
| `title` | String | Required, 1–100 characters |
| `description` | String | Optional, maximum 500 characters |
| `priority` | String | Low, Medium, or High |
| `status` | String | Pending, In Progress, or Completed |
| `dueDate` | Date | Optional task deadline |
| `createdAt` | Date | Automatically generated creation timestamp |
| `updatedAt` | Date | Automatically updated timestamp |

### Default Values

- Priority: `Medium`
- Status: `Pending`
- Description: Empty string
- Due date: `null`

### Database Indexes

- `{ status: 1, priority: 1 }`
- `{ createdAt: -1 }`

For additional details, refer to [Database Schema](docs/DATABASE_SCHEMA.md).

## 9. API Documentation

**Base URL:** `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API and database status |
| GET | `/tasks` | Retrieve tasks |
| GET | `/tasks/stats` | Retrieve dashboard statistics |
| GET | `/tasks/:id` | Retrieve a task by ID |
| POST | `/tasks` | Create a new task |
| PUT | `/tasks/:id` | Update an existing task |
| PATCH | `/tasks/:id/status` | Update task status |
| DELETE | `/tasks/:id` | Delete a task |

### Query Parameters

The `GET /tasks` endpoint supports:

| Parameter | Description |
|---|---|
| `search` | Search tasks by title |
| `status` | Filter by task status |
| `priority` | Filter by priority |
| `sort` | Sort by newest, oldest, or due date |

### HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid input or validation error |
| 404 | Resource or route not found |
| 503 | Database unavailable |
| 500 | Internal server error |

For detailed request and response examples, refer to [API Documentation](docs/API_DOCUMENTATION.md).

## 10. Installation

### Prerequisites

- Node.js 18 or later
- npm
- Git
- MongoDB Atlas account or local MongoDB installation

### Clone the Repository

```powershell
git clone https://github.com/asladkat197/TaskMate-MERN.git
cd TaskMate-MERN
```

### Install Dependencies

```powershell
npm run install:all
```

### Configure Environment Files

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Configure the MongoDB connection string in `server/.env`.

## 11. Environment Configuration

### Backend: `server/.env`

| Variable | Example | Description |
|---|---|---|
| `PORT` | `5000` | Backend server port |
| `MONGODB_URI` | MongoDB connection string | Database connection |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin |
| `NODE_ENV` | `development` | Application environment |

### Frontend: `client/.env`

| Variable | Example | Description |
|---|---|---|
| `VITE_API_URL` | `/api` | API base URL |

**Important:** Never commit actual `.env` files or database credentials. Only `.env.example` files containing placeholders should be uploaded.

## 12. MongoDB Atlas Setup

1. Create an account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free database cluster.
3. Configure database access and create a database user.
4. Add your current IP address under Network Access.
5. Open the cluster connection settings and select Drivers.
6. Copy the MongoDB connection string.
7. Add the database name `taskmate` to the connection string.
8. Place the completed connection string in `server/.env`.

Example:

```env
MONGODB_URI=mongodb+srv://username:password@cluster-host/taskmate?retryWrites=true&w=majority
```

Replace the placeholders with your actual credentials. URL-encode special characters in the password when necessary.

## 13. Local MongoDB Setup

1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community).
2. Start the MongoDB Windows service.
3. Configure the following connection string in `server/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/taskmate
```

The database and collection are created automatically when the application first stores data.

## 14. Running the Backend

Open a terminal in the project directory:

```powershell
cd server
npm run dev
```

The backend starts on:

`http://localhost:5000`

Health-check endpoint:

`http://localhost:5000/api/health`

## 15. Running the Frontend

Open another terminal:

```powershell
cd client
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

### Run Both Applications Together

From the project root:

```powershell
npm run dev
```

This uses Concurrently to start the frontend and backend together.

### Production Build

From the project root:

```powershell
npm run build
```

The Vite production files are generated in `client/dist/`.

## 16. Testing

The backend includes automated API tests using:

- Jest
- Supertest
- mongodb-memory-server

Run the tests from the project root:

```powershell
npm test
```

The test suite contains 26 test cases covering:

- Task creation and validation
- Retrieving all tasks
- Searching and filtering
- Sorting tasks
- Retrieving tasks by ID
- Updating tasks
- Updating task status
- Deleting tasks
- Dashboard statistics
- Health-check endpoint
- Unknown routes
- Malformed JSON
- CORS configuration

To generate a coverage report:

```powershell
npm run test:coverage
```

See [Testing Guide](docs/TESTING_GUIDE.md) for more details.

## 17. Screenshots

### Dashboard

![TaskMate Dashboard](screenshots/dashboard.png)

### Task Management

![TaskMate Task Management](screenshots/tasks.png)

## 18. AI-Assisted Development Using Code0

Code0 is included in the project's development documentation.

The `docs/CODE0_USAGE_LOG.md` file provides a structure for recording AI-assisted development activities, prompts, suggestions, verification, and final implementation decisions.

Only document interactions that actually occurred. Suggested prompts or examples should not be presented as completed Code0 activities.

## 19. Known Limitations

- The application currently supports a single shared task collection without user authentication.
- There is no pagination for large task collections.
- Search currently matches task titles only.
- Due dates do not include a time of day.
- Automated tests focus on backend API functionality; frontend automated tests are not included.

## 20. Future Enhancements

- User authentication and authorization using JWT.
- Individual task management for multiple users.
- Pagination and improved large-data handling.
- Categories and tags.
- Search across titles and descriptions.
- Due-date reminders and notifications.
- Kanban board interface.
- Dark mode.
- Frontend unit and end-to-end testing.
- Cloud deployment.

---

**Author:** Aniket Ladkat

**Project:** TaskMate – Personal Task Manager