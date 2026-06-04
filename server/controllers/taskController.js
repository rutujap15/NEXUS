import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { projectPolicy } from './projectController.js';

const populateTask = (query) =>
  query
    .populate('project', 'title status members owner')
    .populate('assignee', 'name email avatar role')
    .populate('reporter', 'name email avatar role')
    .populate('comments.user', 'name email avatar role')
    .populate('statusHistory.changedBy', 'name email avatar role');

const normalizeList = (value) => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const getAccessibleProject = async (projectId, user, requireEdit = false) => {
  const project = await Project.findById(projectId);

  if (!project) {
    return { error: { status: 404, message: 'Project not found' } };
  }

  const allowed = requireEdit
    ? projectPolicy.canEditProject(project, user)
    : projectPolicy.canViewProject(project, user);

  if (!allowed) {
    return { error: { status: 403, message: 'You do not have access to this project' } };
  }

  return { project };
};

const getAccessibleTask = async (taskId, user, requireEdit = false) => {
  const task = await Task.findById(taskId);

  if (!task) {
    return { error: { status: 404, message: 'Task not found' } };
  }

  const access = await getAccessibleProject(task.project, user, requireEdit);

  if (access.error) {
    return access;
  }

  return { task, project: access.project };
};

const isProjectMember = (project, userId) =>
  project.owner.toString() === userId.toString() ||
  project.members.some((member) => member.user.toString() === userId.toString());

export const listProjectTasks = async (req, res, next) => {
  try {
    const access = await getAccessibleProject(req.params.projectId, req.user);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    const tasks = await populateTask(
      Task.find({ project: req.params.projectId }).sort({ status: 1, order: 1, createdAt: -1 })
    );

    return successResponse(res, 200, tasks, 'Tasks retrieved');
  } catch (error) {
    next(error);
  }
};

export const listMyTasks = async (req, res, next) => {
  try {
    const filters = req.query.status ? { status: req.query.status } : {};
    const tasks = await populateTask(
      Task.find({ assignee: req.user._id, ...filters }).sort({ dueDate: 1, updatedAt: -1 })
    );

    return successResponse(res, 200, tasks, 'My tasks retrieved');
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const access = await getAccessibleProject(req.params.projectId, req.user, true);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    const { title, description, assignee, status, priority, dueDate, order } = req.body;

    if (assignee && !isProjectMember(access.project, assignee)) {
      return errorResponse(res, 400, 'Assignee must be a project member');
    }

    const taskCount = await Task.countDocuments({
      project: access.project._id,
      status: status || 'todo'
    });

    const task = await Task.create({
      title,
      description,
      project: access.project._id,
      assignee: assignee || undefined,
      reporter: req.user._id,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate,
      labels: normalizeList(req.body.labels),
      attachments: normalizeList(req.body.attachments),
      order: Number.isFinite(Number(order)) ? Number(order) : taskCount,
      statusHistory: [{ from: undefined, to: status || 'todo', changedBy: req.user._id }]
    });

    const populated = await populateTask(Task.findById(task._id));
    return successResponse(res, 201, populated, 'Task created');
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req, res, next) => {
  try {
    const access = await getAccessibleTask(req.params.id, req.user);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    const task = await populateTask(Task.findById(req.params.id));
    return successResponse(res, 200, task, 'Task retrieved');
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const access = await getAccessibleTask(req.params.id, req.user, true);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    const { task, project } = access;

    if (req.body.assignee && !isProjectMember(project, req.body.assignee)) {
      return errorResponse(res, 400, 'Assignee must be a project member');
    }

    const previousStatus = task.status;
    const fields = [
      'title',
      'description',
      'assignee',
      'status',
      'priority',
      'dueDate',
      'order'
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field] === '' ? undefined : req.body[field];
      }
    });

    if (req.body.labels !== undefined) {
      task.labels = normalizeList(req.body.labels);
    }

    if (req.body.attachments !== undefined) {
      task.attachments = normalizeList(req.body.attachments);
    }

    if (req.body.status && req.body.status !== previousStatus) {
      task.statusHistory.push({
        from: previousStatus,
        to: req.body.status,
        changedBy: req.user._id
      });
    }

    await task.save();
    const populated = await populateTask(Task.findById(task._id));

    return successResponse(res, 200, populated, 'Task updated');
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const access = await getAccessibleTask(req.params.id, req.user, true);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    await access.task.deleteOne();
    return successResponse(res, 200, null, 'Task deleted');
  } catch (error) {
    next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const access = await getAccessibleTask(req.params.id, req.user, true);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    const { status, order } = req.body;
    const task = access.task;

    if (status && status !== task.status) {
      task.statusHistory.push({
        from: task.status,
        to: status,
        changedBy: req.user._id
      });
      task.status = status;
    }

    if (order !== undefined) {
      task.order = order;
    }

    await task.save();
    const populated = await populateTask(Task.findById(task._id));

    return successResponse(res, 200, populated, 'Task status updated');
  } catch (error) {
    next(error);
  }
};

export const addTaskComment = async (req, res, next) => {
  try {
    const access = await getAccessibleTask(req.params.id, req.user);

    if (access.error) {
      return errorResponse(res, access.error.status, access.error.message);
    }

    access.task.comments.push({
      user: req.user._id,
      text: req.body.text
    });

    await access.task.save();
    const populated = await populateTask(Task.findById(access.task._id));

    return successResponse(res, 201, populated, 'Comment added');
  } catch (error) {
    next(error);
  }
};
