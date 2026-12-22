import { useEffect, useState } from 'react';
import TaskFilters from '../components/TaskFilters';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { PlusIcon } from '../components/Icons';
import useDebounce from '../hooks/useDebounce';
import { fetchTasks } from '../services/taskService';
import { getErrorMessage } from '../utils/helpers';

const DEFAULT_FILTERS = { search: '', status: 'All', priority: 'All', sort: 'newest' };

/** Full task list with search, filters and sorting. Filtering happens on the server. */
export default function Tasks({ refreshKey, actions }) {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Wait until the user stops typing before searching.
  const debouncedSearch = useDebounce(filters.search);
  const { status, priority, sort } = filters;

  useEffect(() => {
    let ignore = false;
    async function loadTasks() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchTasks({ search: debouncedSearch.trim(), status, priority, sort });
        if (!ignore) setTasks(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadTasks();
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, status, priority, sort, refreshKey, retryCount]);

  const isFiltered = debouncedSearch.trim() !== '' || status !== 'All' || priority !== 'All';

  function renderContent() {
    if (error) return <ErrorMessage message={error} onRetry={() => setRetryCount((count) => count + 1)} />;
    if (loading && tasks.length === 0) return <Loader text="Loading tasks…" />;
    if (tasks.length === 0) {
      return isFiltered ? (
        <EmptyState
          title="No matching tasks"
          message="Try a different search term or clear the filters."
          actionLabel="Clear filters"
          onAction={() => setFilters(DEFAULT_FILTERS)}
        />
      ) : (
        <EmptyState
          title="Your task list is empty"
          message="Add a task with a priority and due date to get organised."
          actionLabel="Create your first task"
          onAction={actions.openCreateForm}
        />
      );
    }
    return (
      <div className={`task-grid ${loading ? 'is-refreshing' : ''}`}>
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onEdit={actions.openEditForm}
            onDelete={actions.requestDelete}
            onStatusChange={actions.changeStatus}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p className="page-subtitle">
            {loading ? 'Updating…' : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} shown`}
          </p>
        </div>
        <button className="btn btn-primary" onClick={actions.openCreateForm}>
          <PlusIcon />
          <span>New Task</span>
        </button>
      </div>

      <TaskFilters filters={filters} onChange={setFilters} onReset={() => setFilters(DEFAULT_FILTERS)} />

      {renderContent()}
    </>
  );
}
