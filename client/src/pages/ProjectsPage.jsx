import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, CheckCircle2, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { projectsApi } from '../api/services';
import ProjectFormModal from '../components/ProjectFormModal';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { formatDate, statusLabels } from '../utils/formatters';

const ProjectsPage = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.list
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['projects'] });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingProject
        ? projectsApi.update(editingProject._id, payload)
        : projectsApi.create(payload),
    onSuccess: () => {
      toast.success(editingProject ? 'Project updated' : 'Project created');
      setModalOpen(false);
      setEditingProject(null);
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Unable to save project')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => projectsApi.update(id, payload),
    onSuccess: refresh,
    onError: (error) => toast.error(error.message || 'Unable to update project')
  });

  const deleteMutation = useMutation({
    mutationFn: projectsApi.remove,
    onSuccess: () => {
      toast.success('Project deleted');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Unable to delete project')
  });

  const openNewProject = () => {
    setEditingProject(null);
    setModalOpen(true);
  };

  const openEditProject = (project) => {
    setEditingProject(project);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950">Projects</h1>
          <p className="mt-1 text-sm text-zinc-500">Create, update, archive, and delete projects.</p>
        </div>
        <button
          type="button"
          onClick={openNewProject}
          className="inline-flex items-center gap-2 rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" />
          New project
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-56" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <article key={project._id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/projects/${project._id}`}
                      className="truncate text-lg font-semibold text-zinc-950 hover:underline"
                    >
                      {project.title}
                    </Link>
                    <Badge value={project.status} label={statusLabels[project.status]} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-600">{project.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditProject(project)}
                  className="shrink-0 rounded-md p-2 text-zinc-500 hover:bg-zinc-100"
                  aria-label="Edit project"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
                  <span>Progress</span>
                  <span>{project.stats?.progress || 0}%</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-100">
                  <div
                    className="h-2 rounded-full bg-emerald-500"
                    style={{ width: `${project.stats?.progress || 0}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex -space-x-2">
                  {(project.members || []).slice(0, 5).map((member) => (
                    <Avatar key={member.user?._id || member.user} user={member.user} size="sm" />
                  ))}
                </div>
                <p className="text-xs text-zinc-500">Due {formatDate(project.dueDate)}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  to={`/projects/${project._id}`}
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Board
                </Link>
                <Link
                  to={`/projects/${project._id}/settings`}
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    updateMutation.mutate({
                      id: project._id,
                      payload: { status: project.status === 'completed' ? 'active' : 'completed' }
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-md border border-emerald-200 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {project.status === 'completed' ? 'Reopen' : 'Complete'}
                </button>
                <button
                  type="button"
                  onClick={() => updateMutation.mutate({ id: project._id, payload: { status: 'archived' } })}
                  className="inline-flex items-center gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  <Archive className="h-4 w-4" />
                  Archive
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete this project and its tasks?')) {
                      deleteMutation.mutate(project._id);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-md border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && !projects.length ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-zinc-950">No projects yet</h2>
          <button
            type="button"
            onClick={openNewProject}
            className="mt-5 rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            New project
          </button>
        </div>
      ) : null}

      <ProjectFormModal
        open={modalOpen}
        project={editingProject}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={(payload) => saveMutation.mutate(payload)}
        loading={saveMutation.isPending}
      />
    </div>
  );
};

export default ProjectsPage;
