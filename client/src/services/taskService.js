import axios from 'axios';

// One configured Axios instance for every API call in the app.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/** Removes empty values so the URL only contains filters the user actually set. */
function cleanParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== 'All' && value != null)
  );
}

export async function fetchTasks(filters = {}) {
  const response = await api.get('/tasks', { params: cleanParams(filters) });
  return response.data.data;
}

export async function fetchTaskStats() {
  const response = await api.get('/tasks/stats');
  return response.data.data;
}

export async function createTask(task) {
  const response = await api.post('/tasks', task);
  return response.data.data;
}

export async function updateTask(id, task) {
  const response = await api.put(`/tasks/${id}`, task);
  return response.data.data;
}

export async function updateTaskStatus(id, status) {
  const response = await api.patch(`/tasks/${id}/status`, { status });
  return response.data.data;
}

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);
  return response.data.data;
}
