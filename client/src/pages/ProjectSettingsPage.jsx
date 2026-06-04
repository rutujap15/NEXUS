import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectsApi } from '../api/services';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { dateInputValue } from '../utils/formatters';

const ProjectSettingsPage = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'active',
    dueDate: ''
  });
  const [memberForm, setMemberForm] = useState({ email: '', role: 'viewer' });

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(id)
  });

  useEffect(() => {
    if (project) {
      setForm({
        title: project.title || '',
        description: project.description || '',
        status: project.status || 'active',
        dueDate: dateInputValue(project.dueDate)
      });
    }
  }, [project]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['project', id] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => projectsApi.update(id, payload),
    onSuccess: () => {
      toast.success('Project saved');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Unable to save project')
  });

  const memberMutation = useMutation({
    mutationFn: (payload) => projectsApi.addMember(id, payload),
    onSuccess: () => {
      toast.success('Member saved');
      setMemberForm({ email: '', role: 'viewer' });
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Unable to save member')
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => projectsApi.removeMember(id, userId),
    onSuccess: () => {
      toast.success('Member removed');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Unable to remove member')
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const submitProject = (event) => {
    event.preventDefault();
    saveMutation.mutate({
      ...form,
      dueDate: form.dueDate || undefined
    });
  };

  const submitMember = (event) => {
    event.preventDefault();
    memberMutation.mutate(memberForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to={`/projects/${id}`}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Board
          </Link>
          <h1 className="text-2xl font-semibold text-zinc-950">Project settings</h1>
        </div>
      </div>

      <section className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={submitProject}
          className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-3"
        >
          <h2 className="font-semibold text-zinc-950">Details</h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Title</span>
              <input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                required
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Description</span>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                rows={5}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Status</span>
                <select
                  value={form.status}
                  onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Due date</span>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="mt-5 rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        <div className="space-y-6 lg:col-span-2">
          <form onSubmit={submitMember} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-zinc-950">Invite member</h2>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Email</span>
                <input
                  type="email"
                  value={memberForm.email}
                  onChange={(event) =>
                    setMemberForm((current) => ({ ...current, email: event.target.value }))
                  }
                  required
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Role</span>
                <select
                  value={memberForm.role}
                  onChange={(event) =>
                    setMemberForm((current) => ({ ...current, role: event.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                  <option value="owner">Owner</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              disabled={memberMutation.isPending}
              className="mt-5 w-full rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {memberMutation.isPending ? 'Saving...' : 'Add member'}
            </button>
          </form>

          <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-200 px-5 py-4">
              <h2 className="font-semibold text-zinc-950">Members</h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {(project.members || []).map((member) => (
                <div key={member.user?._id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar user={member.user} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-950">{member.user?.name}</p>
                      <p className="truncate text-xs text-zinc-500">{member.user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge value={member.role} />
                    {member.role !== 'owner' ? (
                      <button
                        type="button"
                        onClick={() => removeMemberMutation.mutate(member.user._id)}
                        className="rounded-md p-2 text-rose-600 hover:bg-rose-50"
                        aria-label="Remove member"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProjectSettingsPage;
