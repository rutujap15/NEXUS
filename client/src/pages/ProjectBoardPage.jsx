import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { CalendarDays, MessageSquare, Plus, Settings } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { projectsApi, tasksApi } from '../api/services';
import TaskSlideOver from '../components/TaskSlideOver';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import {
  formatDate,
  isOverdue,
  priorityLabels,
  statusLabels
} from '../utils/formatters';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'review', title: 'In Review' },
  { id: 'done', title: 'Done' }
];

const TaskCard = ({ task, index, onOpen }) => (
  <Draggable draggableId={task._id} index={index}>
    {(provided, snapshot) => (
      <article
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        onClick={() => onOpen(task)}
        className={`min-h-36 cursor-pointer rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition ${
          snapshot.isDragging ? 'shadow-soft ring-2 ring-zinc-950/10' : 'hover:border-zinc-300'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-sm font-semibold text-zinc-950">{task.title}</h3>
          <Badge value={task.priority} label={priorityLabels[task.priority]} />
        </div>
        {task.description ? (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-zinc-500">{task.description}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-1">
          {(task.labels || []).slice(0, 3).map((label) => (
            <span key={label} className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">
              {label}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {task.assignee ? <Avatar user={task.assignee} size="sm" /> : <div className="h-7 w-7" />}
            <span
              className={`inline-flex items-center gap-1 text-xs ${
                isOverdue(task.dueDate, task.status) ? 'text-rose-600' : 'text-zinc-500'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(task.dueDate)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
            <MessageSquare className="h-3.5 w-3.5" />
            {task.comments?.length || 0}
          </span>
        </div>
      </article>
    )}
  </Draggable>
);

const ProjectBoardPage = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(id)
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['project-tasks', id],
    queryFn: () => projectsApi.tasks(id)
  });

  const groupedTasks = useMemo(() => {
    const grouped = Object.fromEntries(columns.map((column) => [column.id, []]));
    tasks.forEach((task) => {
      grouped[task.status]?.push(task);
    });
    Object.values(grouped).forEach((items) => items.sort((a, b) => a.order - b.order));
    return grouped;
  }, [tasks]);

  const invalidateBoard = () => {
    queryClient.invalidateQueries({ queryKey: ['project-tasks', id] });
    queryClient.invalidateQueries({ queryKey: ['project', id] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      selectedTask
        ? tasksApi.update(selectedTask._id, payload)
        : projectsApi.createTask(id, payload),
    onSuccess: (task) => {
      toast.success(selectedTask ? 'Task updated' : 'Task created');
      setSelectedTask(task);
      setPanelOpen(false);
      invalidateBoard();
    },
    onError: (error) => toast.error(error.message || 'Unable to save task')
  });

  const deleteMutation = useMutation({
    mutationFn: (taskId) => tasksApi.remove(taskId),
    onSuccess: () => {
      toast.success('Task deleted');
      setSelectedTask(null);
      setPanelOpen(false);
      invalidateBoard();
    },
    onError: (error) => toast.error(error.message || 'Unable to delete task')
  });

  const statusMutation = useMutation({
    mutationFn: ({ taskId, payload }) => tasksApi.updateStatus(taskId, payload),
    onSuccess: invalidateBoard,
    onError: (error) => toast.error(error.message || 'Unable to move task')
  });

  const commentMutation = useMutation({
    mutationFn: ({ taskId, text }) => tasksApi.addComment(taskId, { text }),
    onSuccess: (task) => {
      setSelectedTask(task);
      invalidateBoard();
    },
    onError: (error) => toast.error(error.message || 'Unable to add comment')
  });

  const openTask = (task) => {
    setSelectedTask(task);
    setPanelOpen(true);
  };

  const openNewTask = () => {
    setSelectedTask(null);
    setPanelOpen(true);
  };

  const onDragEnd = (result) => {
    if (!result.destination) {
      return;
    }

    statusMutation.mutate({
      taskId: result.draggableId,
      payload: {
        status: result.destination.droppableId,
        order: result.destination.index
      }
    });
  };

  if (projectLoading || tasksLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-[540px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="truncate text-2xl font-semibold text-zinc-950">{project.title}</h1>
            <Badge value={project.status} label={statusLabels[project.status]} />
          </div>
          <p className="mt-1 max-w-3xl text-sm text-zinc-500">{project.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/projects/${id}/settings`}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <button
            type="button"
            onClick={openNewTask}
            className="inline-flex items-center gap-2 rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            New task
          </button>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
          <span>Project progress</span>
          <span>{project.stats?.progress || 0}%</span>
        </div>
        <div className="h-2 rounded-full bg-zinc-200">
          <div
            className="h-2 rounded-full bg-emerald-500"
            style={{ width: `${project.stats?.progress || 0}%` }}
          />
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid min-h-[620px] gap-4 overflow-x-auto pb-2 scrollbar-thin md:grid-cols-2 xl:grid-cols-4">
          {columns.map((column) => (
            <Droppable key={column.id} droppableId={column.id}>
              {(provided, snapshot) => (
                <section
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-w-[280px] rounded-lg border border-zinc-200 p-3 ${
                    snapshot.isDraggingOver ? 'bg-zinc-100' : 'bg-zinc-50'
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between px-1">
                    <h2 className="text-sm font-semibold text-zinc-950">{column.title}</h2>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-zinc-500 ring-1 ring-zinc-200">
                      {groupedTasks[column.id]?.length || 0}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {(groupedTasks[column.id] || []).map((task, index) => (
                      <TaskCard key={task._id} task={task} index={index} onOpen={openTask} />
                    ))}
                    {provided.placeholder}
                  </div>
                </section>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      <TaskSlideOver
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        project={project}
        task={selectedTask}
        saving={saveMutation.isPending}
        onSave={(payload) => saveMutation.mutate(payload)}
        onDelete={() => {
          if (selectedTask && window.confirm('Delete this task?')) {
            deleteMutation.mutate(selectedTask._id);
          }
        }}
        onComment={(text) => commentMutation.mutateAsync({ taskId: selectedTask._id, text })}
      />
    </div>
  );
};

export default ProjectBoardPage;
