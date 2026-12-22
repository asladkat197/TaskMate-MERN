# Interview Preparation – TaskMate

Plain explanations you can give in your own words. Open the files mentioned while you practise, so you can point
to the exact code during the interview.

---

## 1. Why this project was developed

It was built for the Frigga Cloud Labs Software Developer Intern assessment. A task manager is a small problem,
but it needs everything a real product needs: a database model, a REST API, validation, error handling,
a responsive UI and tests. That makes it a good way to show full-stack skills end to end.

**30-second pitch:** "TaskMate is a MERN task manager. React shows a dashboard and a filterable task list, Express
exposes a REST API, and MongoDB stores the tasks through a Mongoose model with validation. The dashboard numbers
come from MongoDB queries, search and filters run on the server, and the API is covered by Jest and Supertest
tests on an isolated in-memory database."

## 2. Why the MERN stack

- **One language everywhere:** JavaScript on the frontend and the backend, and JSON-like documents in the database.
- **JSON end to end:** React sends JSON, Express reads JSON, MongoDB stores BSON (binary JSON). Very little conversion is needed.
- **Flexible documents:** a task maps naturally to one MongoDB document.
- **Large ecosystem:** mature libraries (Mongoose, Axios, Jest) and plenty of documentation.
- It was also the stack the assessment asked for.

## 3. How React communicates with Express

1. A component calls a function in `client/src/services/taskService.js`, e.g. `fetchTasks(filters)`.
2. That function uses a shared Axios instance (`baseURL` = `VITE_API_URL`, default `/api`) to send an HTTP request.
3. In development, React runs on port 5173 and Express on 5000. Vite's proxy (`vite.config.js`) forwards `/api/...`
   to `http://localhost:5000`, so the browser thinks it is the same origin.
4. Express replies with JSON `{ success, data }`. The service returns `response.data.data` to the component, which
   stores it in state, and React re-renders.
5. If the API is called directly from another origin, CORS in `server/app.js` allows only `CLIENT_URL`.

## 4. How REST APIs work (in this project)

REST means resources are identified by URLs, and the HTTP method says what to do with them:

| Method | URL | Action | Status on success |
|--------|-----|--------|-------------------|
| GET | `/api/tasks` | Read the list | 200 |
| GET | `/api/tasks/:id` | Read one | 200 |
| POST | `/api/tasks` | Create | 201 Created |
| PUT | `/api/tasks/:id` | Replace / update | 200 |
| PATCH | `/api/tasks/:id/status` | Partial update | 200 |
| DELETE | `/api/tasks/:id` | Delete | 200 |

The API is **stateless**: every request carries everything the server needs.

## 5. How MongoDB stores tasks

MongoDB is a document database. Each task is one document in the `tasks` collection, with an automatic `_id`
(ObjectId). Documents are stored as BSON, which supports real `Date` values for `dueDate`, `createdAt` and `updatedAt`.

## 6. What Mongoose does

Mongoose is an ODM (Object Document Mapper) between Node.js and MongoDB. In this project it:

- defines the **schema** (fields, types, defaults) in `models/Task.js`;
- **validates** data (required title, max lengths, enum values) before saving;
- adds **timestamps** automatically (`timestamps: true`);
- provides simple methods: `find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete`, `countDocuments`;
- **casts** values, e.g. the string `"2027-01-15"` into a `Date`.

## 7. How CRUD operations work

| CRUD | Frontend | Route | Controller | Mongoose |
|------|----------|-------|------------|----------|
| Create | `createTask(values)` | `POST /api/tasks` | `createTask` | `Task.create(data)` |
| Read | `fetchTasks(filters)` | `GET /api/tasks` | `getTasks` | `Task.find(filter).sort(sort)` |
| Update | `updateTask(id, values)` | `PUT /api/tasks/:id` | `updateTask` | `findByIdAndUpdate(id, data, { new: true, runValidators: true })` |
| Update status | `updateTaskStatus(id, status)` | `PATCH /api/tasks/:id/status` | `updateTaskStatus` | `findByIdAndUpdate(id, { status }, …)` |
| Delete | `deleteTask(id)` | `DELETE /api/tasks/:id` | `deleteTask` | `findByIdAndDelete(id)` |

After every successful change, `useTaskActions` calls `onChanged()`. That increases `refreshKey` in `App.jsx`, and the
visible page fetches fresh data from the API.

## 8. How validation is implemented

Three layers ("defence in depth"):

1. **Frontend** – `TaskForm.jsx`'s `validate()` checks title, lengths and date before sending, and shows messages under each field.
2. **Express middleware** – `validateTask.js` checks the request body (type, length, enum, date) and `validateObjectId.js`
   checks `:id` with `mongoose.isValidObjectId`. Problems become `ApiError(400, 'Validation failed', errors)`.
3. **Mongoose schema** – `required`, `maxlength`, `enum`. `runValidators: true` makes updates validated too.

Why validate on the server when the form already does? Anyone can call the API directly (Postman, curl), so the
server must never trust the client.

## 9. How error handling works

- Controllers are `async`. `asyncHandler` wraps them so a rejected promise goes to `next(error)`. Express 4 does not do this by itself.
- Controllers `throw new ApiError(404, 'Task not found')` for expected problems.
- `notFound` turns unknown routes into a 404 error.
- `errorHandler` (four parameters: `err, req, res, next`) is the single place that builds the error response. It maps:
  Mongoose `ValidationError` → 400 with field messages; `CastError` → 400; invalid JSON → 400;
  MongoDB connection errors → 503; anything else → 500 (logged, with no internal details sent to the client).
- `requireDb` returns 503 straight away if MongoDB is disconnected. `server.js` stops with a clear message if the first connection fails.
- On the frontend, `getErrorMessage()` turns Axios errors into readable text, shown as a toast or an error panel with *Try again*.

## 10. Every major folder

| Folder | What it contains |
|--------|------------------|
| `client/src/components` | Reusable UI building blocks (cards, form, modal, filters, toasts, icons) |
| `client/src/pages` | The two screens; they load data and arrange components |
| `client/src/hooks` | Reusable logic: `useDebounce`, `useTaskActions` |
| `client/src/services` | All HTTP calls (Axios); the UI never builds URLs itself |
| `client/src/utils` | Constants and small pure helper functions |
| `server/config` | Database connection |
| `server/models` | Mongoose schema / model |
| `server/routes` | URL + method → middleware + controller |
| `server/controllers` | Request handling and business logic |
| `server/middleware` | Validation, DB check, error handling |
| `server/utils` | `ApiError`, `asyncHandler` |
| `server/tests` | Jest + Supertest tests and test-database helpers |
| `docs` | Project documentation |

## 11. Important functions

| Function | File | What it does |
|----------|------|--------------|
| `connectDB(uri)` | `server/config/db.js` | Connects Mongoose, fails fast after 10 s |
| `getTasks` | `taskController.js` | Builds a filter from `search`/`status`/`priority`, validates `sort`, queries and sorts; puts tasks without a due date last |
| `escapeRegex` | `taskController.js` | Escapes `.*+?` etc. so user text is searched literally |
| `buildTaskData` | `taskController.js` | Whitelists and trims fields from the request body (ignores unknown fields such as `_id`) |
| `getTaskStats` | `taskController.js` | Runs 4 `countDocuments` and a "recent tasks" query in parallel with `Promise.all`, then computes `completionRate` |
| `validateTask` / `validateStatus` | `middleware/validateTask.js` | Request body validation |
| `errorHandler` | `middleware/errorHandler.js` | Converts any error into a JSON response with the right status |
| `asyncHandler` | `utils/asyncHandler.js` | Passes async errors to Express |
| `fetchTasks` etc. | `client/src/services/taskService.js` | Axios calls; `cleanParams` drops empty filters |
| `useTaskActions` | `client/src/hooks/useTaskActions.js` | Save / delete / status change, modal state, toasts |
| `useDebounce` | `client/src/hooks/useDebounce.js` | Waits 350 ms after typing stops before searching |
| `showToast` | `components/ToastProvider.jsx` | Adds a toast that disappears after 3.5 s |
| `isOverdue` | `client/src/utils/helpers.js` | Due date before today and not completed |

## 12. How the frontend and backend communicate (one full example)

**Change a status to Completed:**
`TaskCard` select `onChange` → `actions.changeStatus(task, 'Completed')` → `updateTaskStatus(id, 'Completed')` →
`PATCH /api/tasks/<id>/status` with `{ "status": "Completed" }` → Vite proxy → Express `requireDb` → `validateObjectId` →
`validateStatus` → `updateTaskStatus` controller → `findByIdAndUpdate` → `200` with the updated task →
toast "marked as Completed" → `refreshKey` + 1 → the page re-fetches → the dashboard ring updates.

## 13. Explaining the architecture in an interview

Draw three boxes: **React → Express → MongoDB**. Then say:

> "The frontend is split into pages, reusable components, a hook for shared actions and a service layer that owns
> all API calls. The backend follows routes → middleware → controllers → model. Routes only map URLs; middleware
> validates input and checks the database; controllers hold the logic; the model defines and validates the data.
> Errors from anywhere go to one central error handler, so every error response has the same shape. I kept
> `app.js` separate from `server.js` so tests can import the app and run against an in-memory MongoDB."

---

## 14. Likely technical questions and answers

**Q: Why is `/stats` defined before `/:id` in the routes?**
A: Express matches routes in order. If `/:id` came first, `GET /api/tasks/stats` would treat `"stats"` as an ID and fail the ObjectId check.

**Q: Difference between PUT and PATCH here?**
A: PUT updates the whole editable task (title is required). PATCH `/status` changes only one field, which suits the quick status dropdown.

**Q: What does `{ new: true, runValidators: true }` do?**
A: `new: true` returns the document *after* the update (the default is the old one). `runValidators: true` applies schema validation to the update, which Mongoose does not do for updates by default.

**Q: How do you handle an invalid ID versus a missing task?**
A: A malformed ID (`12345`) fails `mongoose.isValidObjectId` → 400. A well-formed ID that is not in the database makes `findById` return `null` → the controller throws 404.

**Q: How do search and filters work together?**
A: The frontend sends all of them in one request. The controller adds each one to a single MongoDB filter object (`{ title: { $regex }, status, priority }`), and MongoDB applies them together (logical AND).

**Q: Is the regex search safe?**
A: User input is escaped with `escapeRegex`, so characters like `.*` are treated as plain text. That prevents regex injection and expensive patterns.

**Q: How are the dashboard statistics calculated?**
A: With `countDocuments` for the total and for each status, run in parallel with `Promise.all`, plus a query for the 5 most recently updated tasks. Nothing is hard-coded or calculated from data already in the browser.

**Q: Why debounce the search?**
A: Without it, typing "report" would send 6 requests. The debounce waits until typing pauses for 350 ms, then sends one.

**Q: What is the `ignore` flag in the `useEffect`s?**
A: If filters change quickly, an older request can finish after a newer one. The cleanup function sets `ignore = true` for the old effect, so its late response is discarded and cannot overwrite newer data.

**Q: How does the UI stay in sync with the database?**
A: After every successful change, the page re-fetches from the API (via `refreshKey`) instead of guessing the new state locally, so what you see always matches MongoDB.

**Q: How do you protect secrets?**
A: The connection string is only in `server/.env`, which `.gitignore` excludes. The repository only has `.env.example` with placeholders. The frontend never sees database credentials.

**Q: What does CORS do here?**
A: Browsers block requests to a different origin unless the server allows it. The `cors` middleware allows only `CLIENT_URL` (e.g. `http://localhost:5173`).

**Q: How are tests isolated from real data?**
A: `mongodb-memory-server` starts a temporary MongoDB for the test run. Every test starts with an empty database (`afterEach` clears it), and the database is dropped at the end.

**Q: What is Supertest for?**
A: It sends real HTTP requests to the Express app in memory, without starting a server on a port, and lets you assert the status code and the JSON body.

**Q: What happens if MongoDB goes down while the server is running?**
A: `requireDb` sees `mongoose.connection.readyState !== 1` and returns 503 "Database is not available". The frontend shows that message with a *Try again* button. Mongoose reconnects automatically when the database is back.

**Q: Why no Redux?**
A: The state is small: one list, the filters and some modal state. React state plus one custom hook and one context (toasts) is enough, and easier to read.

**Q: How would you add user accounts?**
A: Add a `User` model and register/login endpoints that issue a JWT, hash passwords with bcrypt, add an `owner` field to `Task`, protect `/api/tasks` with auth middleware, and filter every query by `owner: req.user.id`.

**Q: How would you scale the task list?**
A: Add pagination (`limit`/`skip`, or cursor-based paging on `_id`/`createdAt`), a text index for search, and return `total` so the UI can show page numbers.

**Q: What was the hardest part / what did you learn?**
A: *(Answer honestly from your own experience, for example the date/time-zone handling for due dates, or making the filters work together. Use your Code0 log for concrete examples.)*

## 15. Practice tasks before the interview

- Add a `title` length check and explain where each of the three validation layers catches it.
- Add a new filter (e.g. "overdue only") end to end: controller → service → filter UI. Be ready to describe the steps.
- Break a test on purpose (e.g. expect 201 for a missing title), run `npm test`, and read the Jest output.
- Use MongoDB Compass to watch a document change while you edit it in the UI.
