const ApiError = require('../utils/ApiError');
const { PRIORITIES, STATUSES } = require('../models/Task');

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 500;

function isValidDate(value) {
  return !Number.isNaN(new Date(value).getTime());
}

/**
 * Checks the body of POST /api/tasks and PUT /api/tasks/:id before it reaches the database.
 * Mongoose validates again on save; this layer gives clearer, field-by-field messages.
 */
function validateTask(req, res, next) {
  const { title, description, priority, status, dueDate } = req.body;
  const errors = {};

  if (typeof title !== 'string' || title.trim() === '') {
    errors.title = 'Title is required';
  } else if (title.trim().length > TITLE_MAX) {
    errors.title = `Title cannot be longer than ${TITLE_MAX} characters`;
  }

  if (description !== undefined && description !== null) {
    if (typeof description !== 'string') {
      errors.description = 'Description must be text';
    } else if (description.trim().length > DESCRIPTION_MAX) {
      errors.description = `Description cannot be longer than ${DESCRIPTION_MAX} characters`;
    }
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}`;
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${STATUSES.join(', ')}`;
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== '' && !isValidDate(dueDate)) {
    errors.dueDate = 'Due date must be a valid date';
  }

  if (Object.keys(errors).length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  return next();
}

/** Checks the body of PATCH /api/tasks/:id/status. */
function validateStatus(req, res, next) {
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    return next(
      new ApiError(400, 'Validation failed', {
        status: `Status must be one of: ${STATUSES.join(', ')}`,
      })
    );
  }
  return next();
}

module.exports = { validateTask, validateStatus };
