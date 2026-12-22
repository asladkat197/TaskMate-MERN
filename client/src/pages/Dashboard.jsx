import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import ProgressRing from '../components/ProgressRing';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { CheckIcon, ClockIcon, LayersIcon, PlusIcon, ProgressIcon } from '../components/Icons';
import { fetchTaskStats } from '../services/taskService';
import { getErrorMessage } from '../utils/helpers';

/** Overview page: task counts, completion progress and the most recently changed tasks. */
export default function Dashboard({ refreshKey, actions, onViewAll }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false; // prevents updating state after the page was left
    async function loadStats() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchTaskStats();
        if (!ignore) setStats(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadStats();
    return () => {
      ignore = true;
    };
  }, [refreshKey, retryCount]);

  const statCards = stats
    ? [
        { label: 'Total Tasks', value: stats.total, icon: LayersIcon, variant: 'total' },
        { label: 'Pending', value: stats.pending, icon: ClockIcon, variant: 'pending' },
        { label: 'In Progress', value: stats.inProgress, icon: ProgressIcon, variant: 'progress' },
        { label: 'Completed', value: stats.completed, icon: CheckIcon, variant: 'completed' },
      ]
    : [];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Here is how your work is going.</p>
        </div>
        <button className="btn btn-primary" onClick={actions.openCreateForm}>
          <PlusIcon />
          <span>New Task</span>
        </button>
      </div>

      {loading && !stats && <Loader text="Loading dashboard…" />}
      {error && <ErrorMessage message={error} onRetry={() => setRetryCount((count) => count + 1)} />}

      {stats && (
        <>
          <section className="stats-grid" aria-label="Task statistics">
            {statCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </section>

          <section className="dashboard-grid">
            <div className="panel progress-panel">
              <h2>Completion</h2>
              <ProgressRing percent={stats.completionRate} />
              <div className="progress-bar" aria-hidden="true">
                <span className="segment completed" style={{ flexGrow: stats.completed }} />
                <span className="segment progress" style={{ flexGrow: stats.inProgress }} />
                <span className="segment pending" style={{ flexGrow: stats.pending }} />
              </div>
              <p className="progress-caption">
                {stats.completed} of {stats.total} tasks completed
              </p>
            </div>

            <div className="panel recent-panel">
              <div className="panel-header">
                <h2>Recently updated</h2>
                {stats.total > 0 && (
                  <button className="btn btn-link" onClick={onViewAll}>
                    View all tasks →
                  </button>
                )}
              </div>

              {stats.recentTasks.length === 0 ? (
                <EmptyState
                  title="No tasks yet"
                  message="Create your first task to start tracking your work."
                  actionLabel="Create a task"
                  onAction={actions.openCreateForm}
                />
              ) : (
                <div className="task-grid compact">
                  {stats.recentTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={actions.openEditForm}
                      onDelete={actions.requestDelete}
                      onStatusChange={actions.changeStatus}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
