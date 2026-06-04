import express from 'express';
import { body, param } from 'express-validator';
import {
  deleteUser,
  getUser,
  inviteUser,
  listUsers,
  updateUser
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();
const userIdParam = param('id').isMongoId().withMessage('Valid user id is required');

router.use(protect);

router.get('/', listUsers);

router.post(
  '/invite',
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('name').optional().trim(),
    body('role').optional().isIn(['admin', 'member'])
  ],
  validate,
  inviteUser
);

router
  .route('/:id')
  .get(userIdParam, validate, getUser)
  .put(
    [
      userIdParam,
      body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
      body('avatar').optional().trim(),
      body('role').optional().isIn(['admin', 'member']),
      body('password')
        .optional({ checkFalsy: true })
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters')
    ],
    validate,
    updateUser
  )
  .delete(userIdParam, validate, deleteUser);

export default router;
