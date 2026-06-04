import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

const populateProject = (query) =>
  query
    .populate('owner', 'name email avatar role')
    .populate('members.user', 'name email avatar role');

const getProjectStats = async (projectId) => {
  const [totalTasks, completedTasks] = await Promise.all([
    Task.countDocuments({ project: projectId }),
    Task.countDocuments({ project: projectId, status: 'done' })
  ]);

  return {
    totalTasks,
    completedTasks,
    progress: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0
  };
};

const idOf = (value) => value?._id?.toString() || value?.toString();

const canViewProject = (project, user) => {
  if (user.role === 'admin') {
    return true;
  }

  const userId = user._id.toString();
  return (
    idOf(project.owner) === userId ||
    project.members.some((member) => idOf(member.user) === userId)
  );
};

const canEditProject = (project, user) => {
  if (user.role === 'admin') {
    return true;
  }

  const userId = user._id.toString();

  if (idOf(project.owner) === userId) {
    return true;
  }

  return project.members.some(
    (member) =>
      idOf(member.user) === userId && ['owner', 'editor'].includes(member.role)
  );
};

export const listProjects = async (req, res, next) => {
  try {
    const query =
      req.user.role === 'admin'
        ? {}
        : {
            $or: [{ owner: req.user._id }, { 'members.user': req.user._id }]
          };

    const projects = await populateProject(Project.find(query).sort({ updatedAt: -1 }));
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => ({
        ...project.toObject(),
        stats: await getProjectStats(project._id)
      }))
    );

    return successResponse(res, 200, projectsWithStats, 'Projects retrieved');
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const { title, description, dueDate, status } = req.body;
    const project = await Project.create({
      title,
      description,
      dueDate,
      status: status || 'active',
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'owner' }]
    });

    const populated = await populateProject(Project.findById(project._id));
    return successResponse(
      res,
      201,
      { ...populated.toObject(), stats: await getProjectStats(project._id) },
      'Project created'
    );
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const project = await populateProject(Project.findById(req.params.id));

    if (!project) {
      return errorResponse(res, 404, 'Project not found');
    }

    if (!canViewProject(project, req.user)) {
      return errorResponse(res, 403, 'You do not have access to this project');
    }

    return successResponse(
      res,
      200,
      { ...project.toObject(), stats: await getProjectStats(project._id) },
      'Project retrieved'
    );
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return errorResponse(res, 404, 'Project not found');
    }

    if (!canEditProject(project, req.user)) {
      return errorResponse(res, 403, 'You do not have permission to update this project');
    }

    const allowed = ['title', 'description', 'status', 'dueDate'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    await project.save();
    const populated = await populateProject(Project.findById(project._id));

    return successResponse(
      res,
      200,
      { ...populated.toObject(), stats: await getProjectStats(project._id) },
      'Project updated'
    );
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return errorResponse(res, 404, 'Project not found');
    }

    if (!canEditProject(project, req.user)) {
      return errorResponse(res, 403, 'You do not have permission to delete this project');
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    return successResponse(res, 200, null, 'Project deleted');
  } catch (error) {
    next(error);
  }
};

export const addProjectMember = async (req, res, next) => {
  try {
    const { email, role = 'viewer' } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return errorResponse(res, 404, 'Project not found');
    }

    if (!canEditProject(project, req.user)) {
      return errorResponse(res, 403, 'You do not have permission to manage members');
    }

    const user = await User.findOne({ email: email?.toLowerCase() });

    if (!user) {
      return errorResponse(res, 404, 'User not found. Invite them from the Team page first.');
    }

    const existingMember = project.members.find(
      (member) => idOf(member.user) === user._id.toString()
    );

    if (existingMember) {
      existingMember.role = role;
    } else {
      project.members.push({ user: user._id, role });
    }

    await project.save();
    const populated = await populateProject(Project.findById(project._id));

    return successResponse(res, 200, populated, 'Project member saved');
  } catch (error) {
    next(error);
  }
};

export const removeProjectMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return errorResponse(res, 404, 'Project not found');
    }

    if (!canEditProject(project, req.user)) {
      return errorResponse(res, 403, 'You do not have permission to manage members');
    }

    if (idOf(project.owner) === req.params.userId) {
      return errorResponse(res, 400, 'Project owner cannot be removed');
    }

    project.members = project.members.filter(
      (member) => idOf(member.user) !== req.params.userId
    );

    await project.save();
    await Task.updateMany(
      { project: project._id, assignee: req.params.userId },
      { $unset: { assignee: '' } }
    );

    const populated = await populateProject(Project.findById(project._id));
    return successResponse(res, 200, populated, 'Project member removed');
  } catch (error) {
    next(error);
  }
};

export const projectPolicy = {
  canViewProject,
  canEditProject
};
