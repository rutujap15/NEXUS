import { useQuery } from '@tanstack/react-query';
import { CalendarClock, FolderKanban, ListTodo, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/services';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { formatDate, priorityLabels, statusLabels } from '../utils/formatters';

const SummaryCard = ({ label, value, icon: Icon, tone }) => (
  <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-zinc-500">{label}</p>
        <p className="mt-2 text-3xl font-semibold text-zinc-950">{value}</p>
      </div>
      <div className={`grid h-11 w-11 place-items-center rounded-md ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
    </div>
  </div>
);

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <Skeleton className="h-9 w-64" />
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((item) => (
        <Skeleton key={item} className="h-32" />
      ))}
    </div>
    <div className="grid gap-6 xl:grid-cols-3">
      <Skeleton className="h-96 xl:col-span-2" />
      <Skeleton className="h-96" />
    </div>
  </div>
);

const DashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.get
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const summary = data?.summary || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500">Your project load at a glance.</p>
        </div>
        <Link
          to="/projects"
          className="rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Projects
        </Link>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total projects"
          value={summary.totalProjects ?? 0}
          icon={FolderKanban}
          tone="bg-emerald-50 text-emerald-700"
        />
        <SummaryCard
          label="Due today"
          value={summary.tasksDueToday ?? 0}
          icon={CalendarClock}
          tone="bg-amber-50 text-amber-700"
        />
        <SummaryCard
          label="Overdue"
          value={summary.overdueTasks ?? 0}
          icon={ListTodo}
          tone="bg-rose-50 text-rose-700"
        />
        <SummaryCard
          label="Team members"
          value={summary.teamMembers ?? 0}
          icon={Users}
          tone="bg-sky-50 text-sky-700"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white shadow-sm xl:col-span-2">
          <div className="border-b border-zinc-200 px-5 py-4">
            <h2 className="font-semibold text-zinc-950">Recent activity</h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {(data?.recentActivity || []).map((item) => (
              <div key={`${item.type}-${item.id}`} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-950">{item.title}</p>
                  <p className="mt-1 truncate text-xs text-zinc-500">{item.subtitle}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {item.status ? <Badge value={item.status} label={statusLabels[item.status]} /> : null}
                  <span className="hidden text-xs text-zinc-500 sm:inline">{formatDate(item.updatedAt)}</span>
                </div>
              </div>
            ))}
            {!data?.recentActivity?.length ? (
              <div className="px-5 py-10 text-center text-sm text-zinc-500">No recent activity.</div>
            ) : null}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <h2 className="font-semibold text-zinc-950">My tasks</h2>
            <Link to="/tasks" className="text-sm font-medium text-zinc-950 underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-zinc-100">
            {(data?.myTasks || []).map((task) => (
              <Link
                key={task._id}
                to={`/projects/${task.project?._id}`}
                className="block px-5 py-4 hover:bg-zinc-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-950">{task.title}</p>
                    <p className="mt-1 truncate text-xs text-zinc-500">{task.project?.title}</p>
                  </div>
                  <Badge value={task.priority} label={priorityLabels[task.priority]} />
                </div>
                <p className="mt-2 text-xs text-zinc-500">Due {formatDate(task.dueDate)}</p>
              </Link>
            ))}
            {!data?.myTasks?.length ? (
              <div className="px-5 py-10 text-center text-sm text-zinc-500">No open assignments.</div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
