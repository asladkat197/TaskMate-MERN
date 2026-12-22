/** One number on the dashboard, e.g. "Pending Tasks: 4". */
export default function StatCard({ label, value, icon: StatIcon, variant }) {
  return (
    <div className={`stat-card stat-${variant}`}>
      <div className="stat-icon">
        <StatIcon />
      </div>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
}
