# Testing Guide

## 1. Automated backend tests

**Tools:** Jest (test runner and assertions), Supertest (sends HTTP requests to the Express app without opening a
port), mongodb-memory-server (starts a temporary MongoDB in memory).

**Files**

| File | Purpose |
|------|---------|
| `server/tests/tasks.test.js` | 26 API tests |
| `server/tests/testDb.js` | Connects to an isolated test database, clears it after every test, closes it at the end |

### Run them (Windows PowerShell)

```powershell
cd server
npm install        # only needed once
npm test           # runs: jest --runInBand
```

- `jest` finds every `*.test.js` file and runs it.
- `--runInBand` runs test files one after another in one process. That avoids several test files using the same database at once.
- `npm run test:coverage` adds `--coverage`, which writes an HTML report to `server/coverage/lcov-report/index.html`.

**First run:** mongodb-memory-server downloads a MongoDB binary (about 100 MB) into its cache. That needs internet
access and can take a minute; later runs start in seconds.

**Using your own MongoDB instead** (e.g. if the download is blocked by a firewall):

```powershell
$env:MONGODB_URI_TEST = "mongodb://127.0.0.1:27017/taskmate_test"
npm test
Remove-Item Env:MONGODB_URI_TEST
```

Always use a **separate** database name such as `taskmate_test`: every collection in it is emptied between tests.

### Isolation strategy

- `beforeAll` → connect to the in-memory (or test) database.
- `afterEach` → delete all documents, so every test starts from an empty database.
- `afterAll` → drop the database, close the connection and stop the in-memory server.
- `seedTask()` inserts data straight through the model, so each test sets up exactly what it needs.

### What is covered

| # | Required scenario | Test(s) |
|---|-------------------|---------|
| 1 | Creating a valid task | `creates a valid task and stores it in MongoDB` |
| 2 | Rejecting a task without a title | `rejects a task without a title` |
| 3 | Retrieving all tasks | `retrieves all tasks` |
| 4 | Retrieving a task by ID | `retrieves a task by ID` |
| 5 | Updating a task | `updates a task and returns the updated record` |
| 6 | Updating task status | `updates only the task status` |
| 7 | Deleting a task | `deletes a task from the database` |
| 8 | Handling an invalid task ID | `returns 400 for an invalid task ID`, `PATCH ... returns 400 for an invalid ID` |
| 9 | Handling a nonexistent task | `returns 404 for a task that does not exist`, plus 404 for update and delete |
| 10 | Retrieving dashboard statistics | `returns zeros when there are no tasks`, `calculates statistics from database records` |

Extra tests: invalid enum and date values, model-level validation, combined search + status + priority filters,
due-date sort (no-date tasks last), newest/oldest sort, invalid filter value, empty-title update, invalid status,
health check, unknown route (404 JSON), malformed JSON body (400), CORS header for the frontend origin.

Tests assert both the HTTP response **and** the database state (e.g. after `DELETE`, `Task.findById` returns `null`).

### How the packaged project was verified

The project was prepared in a sandbox that **could not download the MongoDB binary** (the download host was blocked),
so the suite could not be run against a real MongoDB there. Instead:

- The same `tasks.test.js` was run with only the storage layer swapped for an in-memory stand-in that still used the
  real Mongoose schema for validation. **All 26 tests passed** that way. This checks the routes, middleware,
  controllers, validation, filtering, sorting, statistics and error handling, but **not** real MongoDB queries.
- The real `npm test` was started and stopped at the MongoDB binary download, as expected in that sandbox.

**You must run `npm test` on your own machine** (with internet access or `MONGODB_URI_TEST`) to confirm the suite
against real MongoDB, then record the result in the README's *Run the tests* section.

## 2. Frontend and integration checks

There are no automated frontend unit tests (see *Known limitations*). Integration was checked like this:

1. `npm run build --prefix client` – the production build must finish without errors.
2. An automated headless-browser walk-through against the running API (through the Vite `/api` proxy) checked:
   empty dashboard, empty-title validation, creating 4 tasks with toasts, dashboard counts and percentage,
   status change from a card, editing, combined search + filters, "No matching tasks" + *Clear filters*,
   due-date sorting, delete confirmation and deletion, dashboard update after delete, and layouts at 1366 px,
   820 px and 390 px with no horizontal scrolling and no browser console errors.

### Manual integration checklist (run this yourself with real MongoDB)

| ✔ | Step | Expected result |
|---|------|-----------------|
| ☐ | Start backend, open `http://localhost:5000/api/health` | `"database": "connected"` |
| ☐ | Open `http://localhost:5173` with an empty database | Dashboard shows 0s and *No tasks yet* |
| ☐ | New Task → submit with empty title | "Title is required", nothing saved |
| ☐ | Create a task with all fields | Toast "Task created successfully"; task visible in Compass/Atlas |
| ☐ | Create tasks with each status | Dashboard counts and % match the database |
| ☐ | Change a status from the card dropdown | Toast; dashboard numbers change |
| ☐ | Edit a task and save | Changes persist after page refresh |
| ☐ | Search + status + priority together | Only matching tasks shown |
| ☐ | Sort by due date | Earliest first, no-date tasks last |
| ☐ | Delete → Cancel, then Delete → Delete | Cancel keeps it; Delete removes it from MongoDB |
| ☐ | Stop the backend and reload the page | Error panel "Cannot reach the server…" with *Try again* |
| ☐ | Stop MongoDB while the API runs, reload | Error "Database is not available…" (503) |
| ☐ | Resize to phone width (DevTools device toolbar) | Top navigation bar, single-column cards, no sideways scroll |

## 3. Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoMemoryServer` download fails / times out | Check internet or proxy, or use `MONGODB_URI_TEST` with a local MongoDB |
| `Exceeded timeout of 60000 ms` on first run | The binary is still downloading; run `npm test` again |
| `ECONNREFUSED 127.0.0.1:27017` | Local MongoDB service is not running – `Get-Service -Name MongoDB` |
| Tests pass but the app shows "Cannot reach the server" | The backend is not running on port 5000 |
