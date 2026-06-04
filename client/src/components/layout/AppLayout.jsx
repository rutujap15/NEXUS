import {
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  User,
  Users,
  X
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/profile', label: 'Profile', icon: User }
];

const NavItem = ({ item, onClick }) => (
  <NavLink
    to={item.to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
        isActive
          ? 'bg-zinc-950 text-white'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
      }`
    }
  >
    <item.icon className="h-4 w-4" aria-hidden="true" />
    <span>{item.label}</span>
  </NavLink>
);

const Sidebar = ({ onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error(error.message || 'Unable to sign out');
    }
  };

  return (
    <aside className="flex h-full w-72 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-4">
        <NavLink to="/dashboard" onClick={onClose} className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-zinc-950 text-sm font-bold text-white">
            PM
          </div>
          <span className="font-semibold text-zinc-950">ProjectOS</span>
        </NavLink>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavItem key={item.to} item={item} onClick={onClose} />
        ))}
      </nav>
      <div className="border-t border-zinc-200 p-4">
        <div className="mb-4 flex items-center gap-3">
          <Avatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-950">{user?.name}</p>
            <p className="truncate text-xs text-zinc-500">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  );
};

const AppLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex">
        <Sidebar />
      </div>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-semibold text-zinc-950">ProjectOS</span>
          <div className="w-9" />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-zinc-950/40"
            onClick={() => setOpen(false)}
            aria-label="Close navigation overlay"
          />
          <div className="relative h-full">
            <Sidebar onClose={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AppLayout;
