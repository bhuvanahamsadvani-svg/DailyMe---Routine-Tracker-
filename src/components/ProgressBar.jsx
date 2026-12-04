export default function ProgressBar({
  value = 0,
  height = 'h-2.5',
  showLabel = false,
  label = 'Progress',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between text-xs font-medium mb-1.5">
          <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
          <span style={{ color: 'var(--text-primary)' }}>{clamped}%</span>
        </div>
      )}
      <div
        className={`w-full rounded-full overflow-hidden ${height}`}
        style={{ backgroundColor: 'rgba(203, 203, 203, 0.45)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${clamped}%`,
            backgroundColor: 'var(--accent-primary)',
          }}
        />
      </div>
    </div>
  );
}

export function CircularProgress({ value = 0, size = 126, strokeWidth = 10, subtitle = 'Completed' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(203, 203, 203, 0.5)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#6D8196"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="text-2xl font-bold font-display leading-none"
          style={{ color: 'var(--text-primary)' }}
        >
          {clamped}%
        </span>
        <span className="text-[11px] font-medium mt-1" style={{ color: 'var(--text-secondary)' }}>
          {subtitle}
        </span>
      </div>
    </div>
  );
}
