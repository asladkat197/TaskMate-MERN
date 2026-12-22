# Code0 Usage Log

> **How to use this file**
> Record **real** interactions with the Code0 VS Code extension while you work on TaskMate.
> Fill in each entry yourself, from what actually happened. Do not invent prompts, answers or screenshots.
> If Code0 gave a wrong or incomplete suggestion, write that down too. Showing how you caught it
> demonstrates the independent judgement reviewers look for.
>
> Save evidence (screenshots of the Code0 panel, before/after diffs) in `docs/code0-evidence/` and link it below.
> Commit related code changes separately so the Git history shows them.

## Setup record

| Item | Value |
|------|-------|
| VS Code version | |
| Code0 extension version | |
| Date installed | |
| Notes (sign-in, settings, model used if shown) | |

---

## Activity template (copy for each interaction)

```markdown
### Entry N – <short title>

- **Date / time:**
- **Activity area:** Architecture | React components | Express API | MongoDB & validation | Debugging, refactoring & testing
- **Files involved:**
- **Prompt I gave Code0 (exact text):**
- **What Code0 suggested (summary, key code if short):**
- **What I accepted / changed / rejected, and why:**
- **What I independently checked:** (docs read, tests run, manual checks, comparison with requirements)
- **Final outcome:**
- **Evidence:** (screenshot path, commit hash)
```

---

## Activity 1 – Application architecture and project structure

**Suggested prompts**
- "Here is my MERN folder structure for a task manager: <paste tree>. Is anything unnecessary for a small single-user app?"
- "Why would I separate `app.js` (Express app) from `server.js` (listen + DB connect)?"
- "Where should validation live in an Express + Mongoose app: middleware, controller or schema?"

### Entry 1.1 – 
- **Date / time:**
- **Files involved:**
- **Prompt I gave Code0 (exact text):**
- **What Code0 suggested:**
- **What I accepted / changed / rejected, and why:**
- **What I independently checked:**
- **Final outcome:**
- **Evidence:**

---

## Activity 2 – React component development

**Suggested prompts**
- "Review `client/src/components/TaskForm.jsx` for missing validation and accessibility issues."
- "In `Tasks.jsx`, how does the `ignore` flag in `useEffect` prevent stale responses from overwriting newer ones?"
- "Suggest how to make `TaskCard.jsx` clearer on mobile without adding dependencies."

### Entry 2.1 – 
- **Date / time:**
- **Files involved:**
- **Prompt I gave Code0 (exact text):**
- **What Code0 suggested:**
- **What I accepted / changed / rejected, and why:**
- **What I independently checked:**
- **Final outcome:**
- **Evidence:**

---

## Activity 3 – Express REST API development

**Suggested prompts**
- "Review `server/routes/taskRoutes.js`. Is the route order correct for `/stats` and `/:id`?"
- "Are the HTTP status codes in `taskController.js` correct for create, not found and validation errors?"
- "Explain what `asyncHandler` does and what would happen without it in Express 4."

### Entry 3.1 – 
- **Date / time:**
- **Files involved:**
- **Prompt I gave Code0 (exact text):**
- **What Code0 suggested:**
- **What I accepted / changed / rejected, and why:**
- **What I independently checked:**
- **Final outcome:**
- **Evidence:**

---

## Activity 4 – MongoDB integration and validation

**Suggested prompts**
- "Does Mongoose `findByIdAndUpdate` validate updates by default? Check my options in `taskController.js`."
- "Is my title search in `getTasks` safe against regex injection?"
- "Which indexes would help the queries in `taskController.js`?"

### Entry 4.1 – 
- **Date / time:**
- **Files involved:**
- **Prompt I gave Code0 (exact text):**
- **What Code0 suggested:**
- **What I accepted / changed / rejected, and why:**
- **What I independently checked:**
- **Final outcome:**
- **Evidence:**

---

## Activity 5 – Debugging, refactoring and testing

**Suggested prompts**
- "Suggest edge cases missing from `server/tests/tasks.test.js`."
- "My test fails with: <paste the exact error>. What is the cause?"
- "Find duplicated code in the `client/src` folder and suggest a refactor that keeps it beginner-friendly."

### Entry 5.1 – 
- **Date / time:**
- **Files involved:**
- **Prompt I gave Code0 (exact text):**
- **What Code0 suggested:**
- **What I accepted / changed / rejected, and why:**
- **What I independently checked:**
- **Final outcome:**
- **Evidence:**

---

## Reflection (fill in at the end)

- Where did Code0 save the most time?
- Where was it wrong or unhelpful, and how did you notice?
- What would you do differently next time?
