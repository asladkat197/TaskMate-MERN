/**
 * Builds a readable message from an Axios error.
 * Uses the API's own message when there is one, and explains network problems otherwise.
 */
export function getErrorMessage(error) {
  if (error.response) {
    const { data, status } = error.response;
    if (data && data.message) {
      if (data.errors) {
        return `${data.message}: ${Object.values(data.errors).join(', ')}`;
      }
      return data.message;
    }
    return `Request failed with status ${status}`;
  }
  if (error.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Please try again.';
  }
  return 'Cannot reach the server. Make sure the backend is running on port 5000.';
}

/*
 * Due dates are picked as a calendar day (yyyy-mm-dd) and stored by MongoDB as midnight UTC.
 * Reading them back in UTC keeps the same day in every time zone.
 */

/** Formats a due date as e.g. "15 Jan 2030". */
export function formatDate(value, { utc = true } = {}) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(utc ? { timeZone: 'UTC' } : {}),
  });
}

/** Converts a stored due date to the yyyy-mm-dd format an <input type="date"> expects. */
export function toDateInputValue(value) {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

/** Today's date in the user's own time zone, as yyyy-mm-dd. */
export function todayInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** True when the task has a due date before today and is not completed. */
export function isOverdue(task) {
  if (!task.dueDate || task.status === 'Completed') return false;
  return toDateInputValue(task.dueDate) < todayInputValue();
}
