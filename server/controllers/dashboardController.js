import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { successResponse } from '../utils/apiResponse.js';

const taskPopulate = (query) =>
  query
    .populate('project', 'title')
    .populate('assignee', 'name email avatar')
    .populate('reporter', 'name email avatar');

export const getDashboard = async (req, res, next) => {
  try {
    const projectQuery =
      req.user.role === 'admin'
        ? {}
        : {
            $or: [{ owner: req.user._id }, { 'members.user': req.user._id }]
          };

    const projects = await Project.find(projectQuery).select('_id title members owner updatedAt status');
    const projectIds = projects.map((project) => project._id);
    const memberIds = new Set();

    projects.forEach((project) => {
      memberIds.add(project.owner.toString());
      project.members.forEach((member) => memberIds.add(member.user.toString()));
    });

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const [tasksDueToday, overdueTasks, myTasks, recentTasks, recentProjects] =
      await Promise.all([
        Task.countDocuments({
          assignee: req.user._id,
          dueDate: { $gte: start, $lt: end },
          status: { $ne: 'done' }
        }),
        Task.countDocuments({
          assignee: req.user._id,
          dueDate: { $lt: start },
          status: { $ne: 'done' }
        }),
        taskPopulate(
          Task.find({ assignee: req.user._id, status: { $ne: 'done' } })
            .sort({ dueDate: 1, updatedAt: -1 })
            .limit(6)
        ),
        taskPopulate(
          Task.find({ project: { $in: projectIds } }).sort({ updatedAt: -1 }).limit(8)
        ),
        Project.find(projectQuery).select('title status updatedAt createdAt').sort({ updatedAt: -1 }).limit(5)
      ]);

    const recentActivity = [
      ...recentTasks.map((task) => ({
        id: task._id,
        type: 'task',
        title: task.title,
        subtitle: task.project?.title,
        status: task.status,
        updatedAt: task.updatedAt
      })),
      ...recentProjects.map((project) => ({
        id: project._id,
        type: 'project',
        title: project.title,
        subtitle: project.status,
        updatedAt: project.updatedAt
      }))
    ]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 8);

    const teamMembers =
      req.user.role === 'admin'
        ? await User.countDocuments()
        : memberIds.size;

    return successResponse(
      res,
      200,
      {
        summary: {
          totalProjects: projects.length,
          tasksDueToday,
          overdueTasks,
          teamMembers
        },
        myTasks,
        recentActivity
      },
      'Dashboard retrieved'
    );
  } catch (error) {
    next(error);
  }
};
