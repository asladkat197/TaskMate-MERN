import { DashboardIcon, ListIcon, PlusIcon } from './Icons';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'tasks', label: 'My Tasks', icon: ListIcon },
];

/**
 * App navigation. On desktop it is a sidebar; on small screens CSS turns it
 * into a top bar, so one component covers every screen size.
 */
export default function Sidebar({ activePage, onNavigate, onNewTask }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-logo" aria-hidden="true">✓</span>
        <span className="brand-name">TaskMate</span>
      </div>

      <nav className="nav" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, icon: NavIcon }) => (
          <button
            key={id}
            className={`nav-item ${activePage === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
            aria-current={activePage === id ? 'page' : undefined}
          >
            <NavIcon />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <button className="btn btn-primary sidebar-new" onClick={onNewTask}>
        <PlusIcon />
        <span>New Task</span>
      </button>
    </aside>
  );
}
