import Badge from './Badge';
import { CalendarIcon, EditIcon, TrashIcon } from './Icons';
import { STATUSES, toClassName } from '../utils/constants';
import { formatDate, isOverdue } from '../utils/helpers';

/** A single task with its details and the edit / delete / status controls. */
export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const overdue = isOverdue(task);

  return (
    <article className={`task-card priority-${toClassName(task.priority)} ${task.status === 'Completed' ? 'is-done' : ''}`}>
      <header className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <Badge kind="priority" value={task.priority} />
      </header>

      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-meta">
        <Badge kind="status" value={task.status} />
        {task.dueDate && (
          <span className={`due-date ${overdue ? 'overdue' : ''}`}>
            <CalendarIcon />
            {overdue ? 'Overdue · ' : 'Due '}
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      <footer className="task-card-footer">
        <label className="visually-hidden" htmlFor={`status-${task._id}`}>
          Change status of {task.title}
        </label>
        <select
          id={`status-${task._id}`}
          className="status-select"
          value={task.status}
          onChange={(event) => onStatusChange(task, event.target.value)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <div className="task-actions">
          <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit">
            <EditIcon />
          </button>
          <button
            className="icon-button danger"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            title="Delete"
          >
            <TrashIcon />
          </button>
        </div>
      </footer>

      <p className="task-updated">Updated {formatDate(task.updatedAt, { utc: false })}</p>
    </article>
  );
}
