import express from 'express';
import { body, param, query } from 'express-validator';
import {
  addTaskComment,
  deleteTask,
  getTask,
  listMyTasks,
  updateTask,
  updateTaskStatus
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();
const taskIdParam = param('id').isMongoId().withMessage('Valid task id is required');

router.use(protect);

router.get(
  '/',
  [query('status').optional().isIn(['todo', 'in-progress', 'review', 'done'])],
  validate,
  listMyTasks
);

router
  .route('/:id')
  .get(taskIdParam, validate, getTask)
  .put(
    [
      taskIdParam,
      body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty'),
      body('assignee').optional({ checkFalsy: true }).isMongoId(),
      body('status').optional().isIn(['todo', 'in-progress', 'review', 'done']),
      body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
      body('dueDate').optional({ checkFalsy: true }).isISO8601().toDate()
    ],
    validate,
    updateTask
  )
  .delete(taskIdParam, validate, deleteTask);

router.patch(
  '/:id/status',
  [
    taskIdParam,
    body('status').isIn(['todo', 'in-progress', 'review', 'done']),
    body('order').optional().isNumeric()
  ],
  validate,
  updateTaskStatus
);

router.post(
  '/:id/comments',
  [
    taskIdParam,
    body('text').trim().notEmpty().withMessage('Comment text is required')
  ],
  validate,
  addTaskComment
);

export default router;
