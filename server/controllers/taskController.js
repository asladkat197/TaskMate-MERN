const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

const { PRIORITIES, STATUSES } = Task;
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1, createdAt: -1 },
};

/** Escapes characters that have a special meaning in regular expressions. */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Picks only the fields a client is allowed to set, and normalises them. */
function buildTaskData(body) {
  const data = {
    title: body.title.trim(),
    description: typeof body.description === 'string' ? body.description.trim() : '',
    dueDate: body.dueDate ? new Date(body.dueDate) : null,
  };
  if (body.priority) data.priority = body.priority;
  if (body.status) data.status = body.status;
  return data;
}

/**
 * GET /api/tasks
 * Query parameters (all optional, all combinable):
 *   search   - case-insensitive match on title
 *   status   - Pending | In Progress | Completed
 *   priority - Low | Medium | High
 *   sort     - newest (default) | oldest | dueDate
 */
async function getTasks(req, res) {
  const { search = '', status, priority, sort = 'newest' } = req.query;
  const filter = {};

  if (search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }
  if (status && status !== 'All') {
    if (!STATUSES.includes(status)) throw new ApiError(400, `Invalid status filter: ${status}`);
    filter.status = status;
  }
  if (priority && priority !== 'All') {
    if (!PRIORITIES.includes(priority)) throw new ApiError(400, `Invalid priority filter: ${priority}`);
    filter.priority = priority;
  }
  if (!SORT_OPTIONS[sort]) {
    throw new ApiError(400, `Invalid sort option: ${sort}. Use newest, oldest or dueDate`);
  }

  let tasks = await Task.find(filter).sort(SORT_OPTIONS[sort]);

  // MongoDB puts empty due dates first in ascending order; show them last instead.
  if (sort === 'dueDate') {
    tasks = [...tasks.filter((task) => task.dueDate), ...tasks.filter((task) => !task.dueDate)];
  }

  res.status(200).json({ success: true, count: tasks.length, data: tasks });
}

/** GET /api/tasks/:id */
async function getTaskById(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');
  res.status(200).json({ success: true, data: task });
}

/** POST /api/tasks */
async function createTask(req, res) {
  const task = await Task.create(buildTaskData(req.body));
  res.status(201).json({ success: true, message: 'Task created successfully', data: task });
}

/** PUT /api/tasks/:id - replaces the editable fields of a task */
async function updateTask(req, res) {
  const task = await Task.findByIdAndUpdate(req.params.id, buildTaskData(req.body), {
    new: true, // return the updated document instead of the old one
    runValidators: true, // apply schema validation to updates too
  });
  if (!task) throw new ApiError(404, 'Task not found');
  res.status(200).json({ success: true, message: 'Task updated successfully', data: task });
}

/** PATCH /api/tasks/:id/status - changes only the status */
async function updateTaskStatus(req, res) {
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!task) throw new ApiError(404, 'Task not found');
  res.status(200).json({ success: true, message: `Status changed to ${task.status}`, data: task });
}

/** DELETE /api/tasks/:id */
async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');
  res.status(200).json({ success: true, message: 'Task deleted successfully', data: { id: task.id } });
}

/** GET /api/tasks/stats - dashboard numbers counted directly in MongoDB */
async function getTaskStats(req, res) {
  const [total, pending, inProgress, completed, recentTasks] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: 'Pending' }),
    Task.countDocuments({ status: 'In Progress' }),
    Task.countDocuments({ status: 'Completed' }),
    Task.find().sort({ updatedAt: -1 }).limit(5),
  ]);

  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  res.status(200).json({
    success: true,
    data: { total, pending, inProgress, completed, completionRate, recentTasks },
  });
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskStats,
};
