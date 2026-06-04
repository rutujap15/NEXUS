export const statusLabels = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  review: 'In Review',
  done: 'Done',
  active: 'Active',
  archived: 'Archived',
  completed: 'Completed'
};

export const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent'
};

export const formatDate = (date) => {
  if (!date) {
    return 'No date';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(date));
};

export const dateInputValue = (date) => {
  if (!date) {
    return '';
  }

  return new Date(date).toISOString().slice(0, 10);
};

export const isOverdue = (date, status) => {
  if (!date || status === 'done') {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(date) < today;
};

export const initials = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
