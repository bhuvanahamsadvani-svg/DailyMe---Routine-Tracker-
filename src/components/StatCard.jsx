export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  progressValue,
}) {
  return (
    <div className="dm-card dm-card-interactive p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            {title}
          </p>
          <p
            className="text-3xl font-bold font-display mt-2 tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {value}
          </p>
        </div>

        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent-primary)',
          }}
        >
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>

      <div className="space-y-2">
        {typeof progressValue === 'number' && (
          <div
            className="w-full h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'rgba(203, 203, 203, 0.45)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(0, Math.min(100, progressValue))}%`,
                backgroundColor: 'var(--accent-primary)',
              }}
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-xs">
          <span style={{ color: 'var(--text-secondary)' }}>{subtitle}</span>
          {badgeText && (
            <span
              className="px-2.5 py-0.5 rounded-full font-medium shrink-0"
              style={{
                backgroundColor: 'var(--bg-secondary-card)',
                color: 'var(--text-primary)',
              }}
            >
              {badgeText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
