import crypto from 'crypto';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

const publicUserFields = 'name email avatar role createdAt';

export const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select(publicUserFields).sort({ name: 1 });
    return successResponse(res, 200, users, 'Users retrieved');
  } catch (error) {
    next(error);
  }
};

export const inviteUser = async (req, res, next) => {
  try {
    const { name, email, role = 'member' } = req.body;

    if (req.user.role !== 'admin') {
      return errorResponse(res, 403, 'Only admins can invite users');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return errorResponse(res, 400, 'User already exists');
    }

    const temporaryPassword = crypto.randomBytes(8).toString('hex');
    const user = await User.create({
      name: name || email.split('@')[0],
      email,
      password: temporaryPassword,
      role
    });
    const publicUser = await User.findById(user._id).select(publicUserFields);

    return successResponse(
      res,
      201,
      {
        user: publicUser,
        temporaryPassword
      },
      'User invited'
    );
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(publicUserFields);

    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    return successResponse(res, 200, user, 'User retrieved');
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return errorResponse(res, 403, 'You can only update your own profile');
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    const fields = ['name', 'avatar'];

    if (req.user.role === 'admin') {
      fields.push('role');
    }

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    if (req.body.password) {
      user.password = req.body.password;
    }

    await user.save();
    const updated = await User.findById(user._id).select(publicUserFields);

    return successResponse(res, 200, updated, 'User updated');
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return errorResponse(res, 403, 'Only admins can remove users');
    }

    if (req.user._id.toString() === req.params.id) {
      return errorResponse(res, 400, 'You cannot remove your own account');
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    await Project.updateMany(
      { 'members.user': user._id },
      { $pull: { members: { user: user._id } } }
    );
    await Task.updateMany({ assignee: user._id }, { $unset: { assignee: '' } });
    await user.deleteOne();

    return successResponse(res, 200, null, 'User removed');
  } catch (error) {
    next(error);
  }
};
