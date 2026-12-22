import Modal from './Modal';
import TaskForm from './TaskForm';

/**
 * Renders the create/edit form and the delete confirmation for a page.
 * `actions` is the object returned by the useTaskActions() hook.
 */
export default function TaskModals({ actions }) {
  const { formTask, taskToDelete, saving, closeForm, saveTask, cancelDelete, confirmDelete } = actions;

  return (
    <>
      {formTask && (
        <Modal title={formTask._id ? 'Edit task' : 'New task'} onClose={closeForm}>
          <TaskForm initialTask={formTask} onSubmit={saveTask} onCancel={closeForm} saving={saving} />
        </Modal>
      )}

      {taskToDelete && (
        <Modal title="Delete task?" onClose={cancelDelete} size="small">
          <p className="confirm-text">
            <strong>“{taskToDelete.title}”</strong> will be permanently removed. This cannot be undone.
          </p>
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={cancelDelete} disabled={saving}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={confirmDelete} disabled={saving}>
              {saving ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
