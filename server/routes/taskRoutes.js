const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validateObjectId = require('../middleware/validateObjectId');
const { validateTask, validateStatus } = require('../middleware/validateTask');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');

const router = express.Router();

// /stats must be registered before /:id, otherwise Express would treat "stats" as an id.
router.get('/stats', asyncHandler(getTaskStats));

router.route('/')
  .get(asyncHandler(getTasks))
  .post(validateTask, asyncHandler(createTask));

router.route('/:id')
  .get(validateObjectId, asyncHandler(getTaskById))
  .put(validateObjectId, validateTask, asyncHandler(updateTask))
  .delete(validateObjectId, asyncHandler(deleteTask));

router.patch('/:id/status', validateObjectId, validateStatus, asyncHandler(updateTaskStatus));

module.exports = router;
