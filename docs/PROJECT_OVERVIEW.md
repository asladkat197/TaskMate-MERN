# Project Overview – TaskMate

## Summary

TaskMate is a personal task manager built with the MERN stack. It lets one user create tasks, give them a
priority, status and due date, find them again with search and filters, and follow progress on a dashboard
whose numbers come straight from MongoDB.

## Goals and scope

| In scope | Out of scope (see README → Future enhancements) |
|----------|-----------------------------------------------|
| Task CRUD with validation | User accounts and authentication |
| Priority, status, due date | Sharing tasks with other people |
| Dashboard statistics from the database | Notifications / reminders |
| Search + filter + sort, all combinable | Pagination |
| Responsive UI, toasts, loading/empty/error states | Offline mode |
| Automated API tests | Frontend unit tests |

## User journey

1. Open the app → the **Dashboard** shows counts, a completion ring and recently updated tasks
   (or an empty state with a *Create a task* button).
2. Click **New Task** (sidebar / top bar or page header) → fill in the form → *Create task* → a toast confirms.
3. Go to **My Tasks** → search by title, filter by status/priority, sort by date.
4. Change status from the dropdown on a card, click the pencil to edit, or the bin to delete (with confirmation).
5. Return to the Dashboard → the numbers reflect the changes immediately.

## Design decisions

| Decision | Reason |
|----------|--------|
| `app.js` separate from `server.js` | Tests import the app without opening a port or connecting to the real database. |
| Validation in three places (form, middleware, schema) | The form gives instant feedback; the middleware gives clear API messages; the schema guarantees nothing invalid is ever saved, even if another client calls the API. |
| Filtering and sorting on the server | The database does the work, and results stay correct however many tasks there are. |
| Debounced search (350 ms) | Avoids one API call per key press. |
| State-based navigation instead of React Router | Only two pages; fewer dependencies and less to explain. |
| One `useTaskActions` hook in `App` | The "New Task" button, the form and the delete dialog behave the same on every page, with no duplicated code. |
| `refreshKey` counter | After any change, the visible page re-fetches from the API, so the UI always shows what is actually in MongoDB. |
| Custom toast system | A few lines of React Context instead of an extra library; satisfies "no alert()". |
| Inline SVG icons | No icon library to install. |
| `requireDb` middleware | Returns a clear `503` when MongoDB is down instead of a request that hangs. |
| `mongodb-memory-server` for tests | Each test run gets a fresh, isolated database; real data is never touched. |

## Main modules

| Module | Responsibility |
|--------|----------------|
| `client/src/services/taskService.js` | The only place that knows API URLs; every component calls these functions. |
| `client/src/hooks/useTaskActions.js` | Create / update / delete / status logic, modal state and toasts. |
| `client/src/pages/*` | Fetch data for their page and lay out components. |
| `client/src/components/*` | Presentational, reusable building blocks. |
| `server/routes/taskRoutes.js` | Maps URLs and HTTP methods to middleware and controllers. |
| `server/middleware/*` | Validation, database availability, error handling. |
| `server/controllers/taskController.js` | Business logic: builds queries and sends responses. |
| `server/models/Task.js` | Schema, validation rules, indexes. |

## Quality checks performed

- Backend: Jest + Supertest suite (26 tests). See `TESTING_GUIDE.md` for how it was run and what to re-run locally.
- Frontend: `vite build` succeeds; an automated browser walk-through covered creating, validating, editing,
  changing status, filtering, sorting and deleting at desktop, tablet and phone widths.
- No credentials in the repository; `.env` files are git-ignored.
