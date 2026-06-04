import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Trash2, X } from 'lucide-react';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import { dateInputValue, formatDate, priorityLabels, statusLabels } from '../utils/formatters';

const emptyTask = {
  title: '',
  description: '',
  assignee: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  labels: '',
  attachments: ''
};

const statusOptions = ['todo', 'in-progress', 'review', 'done'];
const priorityOptions = ['low', 'medium', 'high', 'urgent'];

const TaskSlideOver = ({
  open,
  onClose,
  project,
  task,
  onSave,
  onDelete,
  onComment,
  saving
}) => {
  const [form, setForm] = useState(emptyTask);
  const [comment, setComment] = useState('');

  const members = useMemo(() => {
    const list = project?.members || [];
    return list.map((member) => member.user).filter(Boolean);
  }, [project]);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        assignee: task.assignee?._id || task.assignee || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        dueDate: dateInputValue(task.dueDate),
        labels: (task.labels || []).join(', '),
        attachments: (task.attachments || []).join(', ')
      });
    } else {
      setForm(emptyTask);
    }
    setComment('');
  }, [task, open]);

  if (!open) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({
      ...form,
      assignee: form.assignee || undefined,
      dueDate: form.dueDate || undefined
    });
  };

  const submitComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) {
      return;
    }
    await onComment(comment.trim());
    setComment('');
  };

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-zinc-950/40"
        onClick={onClose}
        aria-label="Close task panel"
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-2xl flex-col bg-white shadow-soft sm:border-l sm:border-zinc-200">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase text-zinc-500">
              {task ? 'Task details' : 'New task'}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-zinc-950">
              {task?.title || 'Create task'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 scrollbar-thin">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Title</span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Assignee</span>
                <select
                  name="assignee"
                  value={form.assignee}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                >
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Status</span>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Priority</span>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                >
                  {priorityOptions.map((priority) => (
                    <option key={priority} value={priority}>
                      {priorityLabels[priority]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Due date</span>
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Labels</span>
              <input
                name="labels"
                value={form.labels}
                onChange={handleChange}
                placeholder="design, qa, release"
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Attachments</span>
              <input
                name="attachments"
                value={form.attachments}
                onChange={handleChange}
                placeholder="https://..."
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
              />
            </label>
            <div className="flex flex-wrap justify-between gap-3 pt-2">
              {task ? (
                <button
                  type="button"
                  onClick={onDelete}
                  className="inline-flex items-center gap-2 rounded-md border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save task'}
              </button>
            </div>
          </form>

          {task ? (
            <>
              <section className="mt-8 border-t border-zinc-200 pt-6">
                <div className="mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-zinc-500" />
                  <h3 className="text-sm font-semibold text-zinc-950">Comments</h3>
                </div>
                <div className="space-y-3">
                  {(task.comments || []).map((item) => (
                    <div key={item._id} className="flex gap-3 rounded-lg bg-zinc-50 p-3">
                      <Avatar user={item.user} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-zinc-950">{item.user?.name}</p>
                          <p className="text-xs text-zinc-500">{formatDate(item.createdAt)}</p>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-700">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={submitComment} className="mt-4 flex gap-2">
                  <input
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Add a comment"
                    className="min-w-0 flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-950"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                  >
                    Add
                  </button>
                </form>
              </section>

              <section className="mt-8 border-t border-zinc-200 pt-6">
                <h3 className="text-sm font-semibold text-zinc-950">Status history</h3>
                <div className="mt-3 space-y-2">
                  {(task.statusHistory || []).slice().reverse().map((item, index) => (
                    <div
                      key={`${item.changedAt}-${index}`}
                      className="flex flex-wrap items-center gap-2 text-sm text-zinc-600"
                    >
                      {item.from ? <Badge value={item.from} label={statusLabels[item.from]} /> : null}
                      <span>to</span>
                      <Badge value={item.to} label={statusLabels[item.to]} />
                      <span>by {item.changedBy?.name || 'Unknown'}</span>
                      <span className="text-xs text-zinc-500">{formatDate(item.changedAt)}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : null}
        </div>
      </aside>
    </div>
  );
};

export default TaskSlideOver;
