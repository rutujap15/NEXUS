import { initials } from '../../utils/formatters';

const Avatar = ({ user, size = 'md' }) => {
  const sizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-sm',
    lg: 'h-12 w-12 text-base'
  };

  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className={`${sizes[size]} rounded-full object-cover ring-1 ring-zinc-200`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} grid place-items-center rounded-full bg-zinc-900 font-semibold text-white ring-1 ring-zinc-200`}
      title={user?.name}
    >
      {initials(user?.name || user?.email || '?')}
    </div>
  );
};

export default Avatar;
