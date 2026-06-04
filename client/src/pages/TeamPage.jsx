import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MailPlus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { formatDate } from '../utils/formatters';

const TeamPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', email: '', role: 'member' });
  const [temporaryPassword, setTemporaryPassword] = useState('');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.list
  });

  const inviteMutation = useMutation({
    mutationFn: usersApi.invite,
    onSuccess: (data) => {
      setTemporaryPassword(data.temporaryPassword);
      setForm({ name: '', email: '', role: 'member' });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Member invited');
    },
    onError: (error) => toast.error(error.message || 'Unable to invite member')
  });

  const removeMutation = useMutation({
    mutationFn: usersApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Member removed');
    },
    onError: (error) => toast.error(error.message || 'Unable to remove member')
  });

  const submitInvite = (event) => {
    event.preventDefault();
    setTemporaryPassword('');
    inviteMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">Team</h1>
        <p className="mt-1 text-sm text-zinc-500">Members available for project assignment.</p>
      </div>

      {user?.role === 'admin' ? (
        <form
          onSubmit={submitInvite}
          className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2">
            <MailPlus className="h-5 w-5 text-zinc-500" />
            <h2 className="font-semibold text-zinc-950">Invite member</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <label className="block md:col-span-1">
              <span className="text-sm font-medium text-zinc-700">Name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-zinc-700">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Role</span>
              <select
                value={form.role}
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={inviteMutation.isPending}
              className="rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {inviteMutation.isPending ? 'Inviting...' : 'Invite'}
            </button>
            {temporaryPassword ? (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
                Temporary password: <span className="font-semibold">{temporaryPassword}</span>
              </p>
            ) : null}
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Skeleton key={item} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {users.map((member) => (
            <article key={member._id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar user={member} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-zinc-950">{member.name}</p>
                    <p className="truncate text-sm text-zinc-500">{member.email}</p>
                  </div>
                </div>
                <Badge value={member.role} />
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-zinc-500">Joined {formatDate(member.createdAt)}</p>
                {user?.role === 'admin' && user?._id !== member._id ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Remove this member?')) {
                        removeMutation.mutate(member._id);
                      }
                    }}
                    className="rounded-md p-2 text-rose-600 hover:bg-rose-50"
                    aria-label="Remove member"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeamPage;
