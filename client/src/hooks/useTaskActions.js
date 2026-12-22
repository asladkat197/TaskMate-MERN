import { useState } from 'react';
import { createTask, deleteTask, updateTask, updateTaskStatus } from '../services/taskService';
import { useToast } from '../components/ToastProvider';
import { getErrorMessage } from '../utils/helpers';

/**
 * Shared create / edit / delete / status logic used by both the Dashboard and the Tasks page.
 * Keeps the modal state here so each page only has to render the modals.
 *
 * @param {Function} onChanged called after any successful change so the page can reload its data
 */
export default function useTaskActions(onChanged) {
  const { showToast } = useToast();
  const [formTask, setFormTask] = useState(null); // null = closed, {} = new task, task = edit
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const openCreateForm = () => setFormTask({});
  const openEditForm = (task) => setFormTask(task);
  const closeForm = () => setFormTask(null);

  async function saveTask(values) {
    setSaving(true);
    try {
      if (formTask && formTask._id) {
        await updateTask(formTask._id, values);
        showToast('Task updated successfully');
      } else {
        await createTask(values);
        showToast('Task created successfully');
      }
      setFormTask(null);
      await onChanged();
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(task, status) {
    if (task.status === status) return;
    try {
      await updateTaskStatus(task._id, status);
      showToast(`"${task.title}" marked as ${status}`);
      await onChanged();
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    }
  }

  async function confirmDelete() {
    if (!taskToDelete) return;
    setSaving(true);
    try {
      await deleteTask(taskToDelete._id);
      showToast('Task deleted successfully');
      setTaskToDelete(null);
      await onChanged();
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setSaving(false);
    }
  }

  return {
    formTask,
    taskToDelete,
    saving,
    openCreateForm,
    openEditForm,
    closeForm,
    saveTask,
    changeStatus,
    requestDelete: setTaskToDelete,
    cancelDelete: () => setTaskToDelete(null),
    confirmDelete,
  };
}
