import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { usersApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    avatar: user?.avatar || '',
    password: ''
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => usersApi.update(user._id, payload),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setForm((current) => ({ ...current, password: '' }));
      toast.success('Profile updated');
    },
    onError: (error) => toast.error(error.message || 'Unable to update profile')
  });

  const submitProfile = (event) => {
    event.preventDefault();
    updateMutation.mutate({
      name: form.name,
      avatar: form.avatar,
      password: form.password || undefined
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500">Account settings and identity.</p>
      </div>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-4">
            <Avatar user={{ ...user, avatar: form.avatar, name: form.name }} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-zinc-950">{user?.name}</p>
              <p className="truncate text-sm text-zinc-500">{user?.email}</p>
              <div className="mt-2">
                <Badge value={user?.role} />
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={submitProfile}
          className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-3"
        >
          <h2 className="font-semibold text-zinc-950">Settings</h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Avatar URL</span>
              <input
                value={form.avatar}
                onChange={(event) => setForm((current) => ({ ...current, avatar: event.target.value }))}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">New password</span>
              <input
                type="password"
                minLength={6}
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="mt-5 rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default ProfilePage;
