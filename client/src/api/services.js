import api from './client';

const unwrap = (promise) => promise.then((response) => response.data);

export const authApi = {
  register: (payload) => unwrap(api.post('/auth/register', payload)).then((data) => data.user),
  login: (payload) => unwrap(api.post('/auth/login', payload)).then((data) => data.user),
  logout: () => api.post('/auth/logout'),
  me: () => unwrap(api.get('/auth/me')).then((data) => data.user)
};

export const dashboardApi = {
  get: () => unwrap(api.get('/dashboard'))
};

export const projectsApi = {
  list: () => unwrap(api.get('/projects')),
  create: (payload) => unwrap(api.post('/projects', payload)),
  get: (id) => unwrap(api.get(`/projects/${id}`)),
  update: (id, payload) => unwrap(api.put(`/projects/${id}`, payload)),
  remove: (id) => api.delete(`/projects/${id}`),
  addMember: (id, payload) => unwrap(api.post(`/projects/${id}/members`, payload)),
  removeMember: (id, userId) => unwrap(api.delete(`/projects/${id}/members/${userId}`)),
  tasks: (projectId) => unwrap(api.get(`/projects/${projectId}/tasks`)),
  createTask: (projectId, payload) => unwrap(api.post(`/projects/${projectId}/tasks`, payload))
};

export const tasksApi = {
  listMine: (params) => unwrap(api.get('/tasks', { params })),
  get: (id) => unwrap(api.get(`/tasks/${id}`)),
  update: (id, payload) => unwrap(api.put(`/tasks/${id}`, payload)),
  remove: (id) => api.delete(`/tasks/${id}`),
  updateStatus: (id, payload) => unwrap(api.patch(`/tasks/${id}/status`, payload)),
  addComment: (id, payload) => unwrap(api.post(`/tasks/${id}/comments`, payload))
};

export const usersApi = {
  list: () => unwrap(api.get('/users')),
  get: (id) => unwrap(api.get(`/users/${id}`)),
  update: (id, payload) => unwrap(api.put(`/users/${id}`, payload)),
  invite: (payload) => unwrap(api.post('/users/invite', payload)),
  remove: (id) => api.delete(`/users/${id}`)
};
