import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Project from './models/Project.js';
import Task from './models/Task.js';
import User from './models/User.js';

dotenv.config();

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const seed = async () => {
  await connectDB();

  await Promise.all([Task.deleteMany(), Project.deleteMany(), User.deleteMany()]);

  const [admin, maya, liam] = await User.create([
    {
      name: 'Alex Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    },
    {
      name: 'Maya Chen',
      email: 'maya@example.com',
      password: 'password123',
      role: 'member'
    },
    {
      name: 'Liam Carter',
      email: 'liam@example.com',
      password: 'password123',
      role: 'member'
    }
  ]);

  const [launchProject, opsProject] = await Project.create([
    {
      title: 'Product Launch',
      description: 'Coordinate the public launch plan, release notes, QA, and customer readiness.',
      owner: admin._id,
      members: [
        { user: admin._id, role: 'owner' },
        { user: maya._id, role: 'editor' },
        { user: liam._id, role: 'viewer' }
      ],
      dueDate: addDays(30),
      status: 'active'
    },
    {
      title: 'Operations Revamp',
      description: 'Improve internal workflows, task handoffs, and team reporting cadence.',
      owner: maya._id,
      members: [
        { user: maya._id, role: 'owner' },
        { user: admin._id, role: 'editor' },
        { user: liam._id, role: 'editor' }
      ],
      dueDate: addDays(45),
      status: 'active'
    }
  ]);

  const sampleTasks = [
    ['Finalize release checklist', launchProject._id, maya._id, 'todo', 'high', 5, ['release'], 0],
    ['Write launch announcement', launchProject._id, admin._id, 'in-progress', 'medium', 8, ['copy'], 0],
    ['Review onboarding emails', launchProject._id, liam._id, 'review', 'medium', 3, ['customer'], 0],
    ['Publish help center updates', launchProject._id, maya._id, 'done', 'low', -1, ['docs'], 0],
    ['QA signup flow', launchProject._id, liam._id, 'todo', 'urgent', 2, ['qa'], 1],
    ['Map current handoff process', opsProject._id, liam._id, 'done', 'medium', -3, ['ops'], 0],
    ['Create weekly project report', opsProject._id, admin._id, 'in-progress', 'high', 1, ['reporting'], 0],
    ['Define intake form fields', opsProject._id, maya._id, 'todo', 'medium', 9, ['process'], 0],
    ['Pilot new standup format', opsProject._id, liam._id, 'review', 'low', 12, ['team'], 0],
    ['Archive unused templates', opsProject._id, maya._id, 'todo', 'low', 14, ['cleanup'], 1]
  ];

  await Task.create(
    sampleTasks.map(([title, project, assignee, status, priority, dueIn, labels, order]) => ({
      title,
      description: `${title} for the ${project.toString() === launchProject._id.toString() ? 'Product Launch' : 'Operations Revamp'} project.`,
      project,
      assignee,
      reporter: admin._id,
      status,
      priority,
      dueDate: addDays(dueIn),
      labels,
      attachments: [],
      comments: [
        {
          user: admin._id,
          text: 'Seeded note to start the discussion.'
        }
      ],
      statusHistory: [{ to: status, changedBy: admin._id }],
      order
    }))
  );

  console.log('Database seeded successfully.');
  console.log('Admin: admin@example.com / password123');
  await mongoose.connection.close();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.connection.close();
  process.exit(1);
});
