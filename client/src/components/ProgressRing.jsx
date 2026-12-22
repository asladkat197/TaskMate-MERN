const SIZE = 140;
const STROKE = 12;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular progress indicator showing the percentage of completed tasks. */
export default function ProgressRing({ percent }) {
  const safePercent = Math.min(100, Math.max(0, percent));
  const offset = CIRCUMFERENCE * (1 - safePercent / 100);

  return (
    <div className="progress-ring" role="img" aria-label={`${safePercent}% of tasks completed`}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle className="progress-ring-track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} strokeWidth={STROKE} />
        <circle
          className="progress-ring-value"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>
      <div className="progress-ring-label">
        <strong>{safePercent}%</strong>
        <span>completed</span>
      </div>
    </div>
  );
}
