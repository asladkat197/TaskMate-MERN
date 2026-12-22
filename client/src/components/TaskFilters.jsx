import { SearchIcon } from './Icons';
import { PRIORITIES, SORT_OPTIONS, STATUSES } from '../utils/constants';

/** Search box plus status, priority and sort controls. All of them work together. */
export default function TaskFilters({ filters, onChange, onReset }) {
  const handleChange = (event) => onChange({ ...filters, [event.target.name]: event.target.value });
  const hasActiveFilters =
    filters.search || filters.status !== 'All' || filters.priority !== 'All' || filters.sort !== 'newest';

  return (
    <div className="filters" role="search">
      <div className="search-box">
        <SearchIcon />
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="Search tasks by title…"
          aria-label="Search tasks by title"
        />
      </div>

      <select name="status" value={filters.status} onChange={handleChange} aria-label="Filter by status">
        <option value="All">All statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select name="priority" value={filters.priority} onChange={handleChange} aria-label="Filter by priority">
        <option value="All">All priorities</option>
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </select>

      <select name="sort" value={filters.sort} onChange={handleChange} aria-label="Sort tasks">
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button className="btn btn-link" onClick={onReset}>
          Clear filters
        </button>
      )}
    </div>
  );
}
