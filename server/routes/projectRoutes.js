import express from 'express';
import { body, param } from 'express-validator';
import {
  addProjectMember,
  createProject,
  deleteProject,
  getProject,
  listProjects,
  removeProjectMember,
  updateProject
} from '../controllers/projectController.js';
import {
  createTask,
  listProjectTasks
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const projectIdParam = param('id').isMongoId().withMessage('Valid project id is required');
const projectIdForTasksParam = param('projectId')
  .isMongoId()
  .withMessage('Valid project id is required');

router.use(protect);

router
  .route('/')
  .get(listProjects)
  .post(
    [
      body('title').trim().notEmpty().withMessage('Project title is required'),
      body('status').optional().isIn(['active', 'archived', 'completed']),
      body('dueDate').optional({ checkFalsy: true }).isISO8601().toDate()
    ],
    validate,
    createProject
  );

router
  .route('/:id')
  .get(projectIdParam, validate, getProject)
  .put(
    [
      projectIdParam,
      body('title').optional().trim().notEmpty().withMessage('Project title cannot be empty'),
      body('status').optional().isIn(['active', 'archived', 'completed']),
      body('dueDate').optional({ checkFalsy: true }).isISO8601().toDate()
    ],
    validate,
    updateProject
  )
  .delete(projectIdParam, validate, deleteProject);

router.post(
  '/:id/members',
  [
    projectIdParam,
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('role').optional().isIn(['owner', 'editor', 'viewer'])
  ],
  validate,
  addProjectMember
);

router.delete(
  '/:id/members/:userId',
  [
    projectIdParam,
    param('userId').isMongoId().withMessage('Valid user id is required')
  ],
  validate,
  removeProjectMember
);

router
  .route('/:projectId/tasks')
  .get(projectIdForTasksParam, validate, listProjectTasks)
  .post(
    [
      projectIdForTasksParam,
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('assignee').optional({ checkFalsy: true }).isMongoId(),
      body('status').optional().isIn(['todo', 'in-progress', 'review', 'done']),
      body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
      body('dueDate').optional({ checkFalsy: true }).isISO8601().toDate()
    ],
    validate,
    createTask
  );

export default router;
