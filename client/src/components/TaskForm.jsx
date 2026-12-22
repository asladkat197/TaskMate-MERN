import { useState } from 'react';
import { DESCRIPTION_MAX, PRIORITIES, STATUSES, TITLE_MAX } from '../utils/constants';
import { toDateInputValue } from '../utils/helpers';

/** Checks the form values and returns an object of { field: message } for every problem. */
function validate(values) {
  const errors = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Title is required';
  else if (title.length > TITLE_MAX) errors.title = `Title cannot be longer than ${TITLE_MAX} characters`;

  if (values.description.trim().length > DESCRIPTION_MAX) {
    errors.description = `Description cannot be longer than ${DESCRIPTION_MAX} characters`;
  }
  if (values.dueDate && Number.isNaN(new Date(values.dueDate).getTime())) {
    errors.dueDate = 'Please enter a valid date';
  }
  return errors;
}

/** Form used for both creating a new task and editing an existing one. */
export default function TaskForm({ initialTask, onSubmit, onCancel, saving }) {
  const isEditing = Boolean(initialTask && initialTask._id);
  const [values, setValues] = useState({
    title: initialTask?.title || '',
    description: initialTask?.description || '',
    priority: initialTask?.priority || 'Medium',
    status: initialTask?.status || 'Pending',
    dueDate: toDateInputValue(initialTask?.dueDate),
  });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    // Clear a field's error as soon as the user starts fixing it.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate || null,
    });
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="title">
          Title <span className="required">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={values.title}
          onChange={handleChange}
          placeholder="e.g. Finish the project report"
          maxLength={TITLE_MAX + 20}
          aria-invalid={Boolean(errors.title)}
          autoFocus
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          value={values.description}
          onChange={handleChange}
          placeholder="Add any details (optional)"
          aria-invalid={Boolean(errors.description)}
        />
        <div className="field-hint">
          {errors.description ? (
            <p className="field-error">{errors.description}</p>
          ) : (
            <span />
          )}
          <span className={values.description.length > DESCRIPTION_MAX ? 'over-limit' : ''}>
            {values.description.length}/{DESCRIPTION_MAX}
          </span>
        </div>
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="priority">Priority</label>
          <select id="priority" name="priority" value={values.priority} onChange={handleChange}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="dueDate">Due date</label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            value={values.dueDate}
            onChange={handleChange}
            aria-invalid={Boolean(errors.dueDate)}
          />
          {errors.dueDate && <p className="field-error">{errors.dueDate}</p>}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
