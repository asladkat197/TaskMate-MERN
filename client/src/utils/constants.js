export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'In Progress', 'Completed'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'dueDate', label: 'Due date' },
];

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 500;

/** Turns "In Progress" into "in-progress" for use in CSS class names. */
export function toClassName(value) {
  return value.toLowerCase().replace(/\s+/g, '-');
}
