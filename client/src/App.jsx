import { useCallback, useState } from 'react';
import Sidebar from './components/Sidebar';
import TaskModals from './components/TaskModals';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import useTaskActions from './hooks/useTaskActions';

/**
 * Root component. It keeps track of which page is shown and owns the shared
 * task actions, so the "New Task" button works the same from any page.
 * Two pages do not need a router, so simple state is used instead.
 */
export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  // Increasing this number tells the visible page to reload its data from the API.
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);
  const actions = useTaskActions(refresh);

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} onNewTask={actions.openCreateForm} />

      <main className="main-content">
        {activePage === 'dashboard' ? (
          <Dashboard refreshKey={refreshKey} actions={actions} onViewAll={() => setActivePage('tasks')} />
        ) : (
          <Tasks refreshKey={refreshKey} actions={actions} />
        )}
      </main>

      <TaskModals actions={actions} />
    </div>
  );
}
