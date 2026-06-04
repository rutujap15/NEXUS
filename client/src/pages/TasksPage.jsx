import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { tasksApi } from '../api/services';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { formatDate, isOverdue, priorityLabels, statusLabels } from '../utils/formatters';

const statusOptions = ['todo', 'in-progress', 'review', 'done'];

const TasksPage = () => {
  const queryClient = useQueryClient();
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: () => tasksApi.listMine()
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => tasksApi.updateStatus(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => toast.error(error.message || 'Unable to update task')
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">My tasks</h1>
        <p className="mt-1 text-sm text-zinc-500">Assignments across active project boards.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="hidden grid-cols-12 border-b border-zinc-200 bg-zinc-50 px-5 py-3 text-xs font-semibold uppercase text-zinc-500 md:grid">
            <div className="col-span-4">Task</div>
            <div className="col-span-2">Project</div>
            <div className="col-span-2">Priority</div>
            <div className="col-span-2">Due</div>
            <div className="col-span-2">Status</div>
          </div>
          <div className="divide-y divide-zinc-100">
            {tasks.map((task) => (
              <div key={task._id} className="grid gap-3 px-5 py-4 md:grid-cols-12 md:items-center">
                <div className="min-w-0 md:col-span-4">
                  <p className="truncate text-sm font-semibold text-zinc-950">{task.title}</p>
                  <p className="mt-1 line-clamp-1 text-xs text-zinc-500">{task.description}</p>
                </div>
                <div className="min-w-0 md:col-span-2">
                  <Link
                    to={`/projects/${task.project?._id}`}
                    className="truncate text-sm font-medium text-zinc-700 hover:underline"
                  >
                    {task.project?.title}
                  </Link>
                </div>
                <div className="md:col-span-2">
                  <Badge value={task.priority} label={priorityLabels[task.priority]} />
                </div>
                <div className="md:col-span-2">
                  <span
                    className={`text-sm ${
                      isOverdue(task.dueDate, task.status) ? 'font-medium text-rose-600' : 'text-zinc-600'
                    }`}
                  >
                    {formatDate(task.dueDate)}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <select
                    value={task.status}
                    onChange={(event) =>
                      statusMutation.mutate({ id: task._id, status: event.target.value })
                    }
                    className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          {!tasks.length ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 flex justify-center">
                <Avatar user={{ name: 'OK' }} />
              </div>
              <h2 className="font-semibold text-zinc-950">No assigned tasks</h2>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default TasksPage;
