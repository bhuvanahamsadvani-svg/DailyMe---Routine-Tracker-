import { WEEKDAYS } from '../data/mockData';

function getHeatmapStyle(day) {
  if (day.isFuture || day.total === 0) {
    return {
      bg: 'rgba(203, 203, 203, 0.16)',
      text: 'var(--text-muted)',
      border: 'transparent',
    };
  }
  if (day.percentage === 100) {
    return {
      bg: '#6D8196',
      text: '#FFFFFF',
      border: '#6D8196',
    };
  }
  if (day.percentage >= 75) {
    return {
      bg: 'rgba(109, 129, 150, 0.65)',
      text: '#FFFFFF',
      border: 'rgba(109, 129, 150, 0.7)',
    };
  }
  if (day.percentage >= 45) {
    return {
      bg: 'rgba(109, 129, 150, 0.32)',
      text: '#4A4A4A',
      border: 'rgba(109, 129, 150, 0.35)',
    };
  }
  if (day.percentage > 0) {
    return {
      bg: 'rgba(203, 203, 203, 0.5)',
      text: '#4A4A4A',
      border: '#CBCBCB',
    };
  }
  return {
    bg: 'rgba(74, 74, 74, 0.12)',
    text: '#4A4A4A',
    border: 'rgba(74, 74, 74, 0.22)',
  };
}

export default function MonthlyCalendar({
  leadingEmptySlots = 0,
  calendarDays = [],
  selectedDateKey,
  onSelectDate,
}) {
  return (
    <div>
      {/* Weekday Headings */}
      <div className="grid grid-cols-7 gap-2 mb-2.5">
        {WEEKDAYS.map((w) => (
          <div
            key={w.key}
            className="text-center text-xs font-semibold uppercase tracking-wider py-1"
            style={{ color: 'var(--text-muted)' }}
          >
            {w.label}
          </div>
        ))}
      </div>

      {/* Calendar Cells */}
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: leadingEmptySlots }).map((_, idx) => (
          <div key={`empty-${idx}`} className="aspect-square rounded-2xl" />
        ))}

        {calendarDays.map((day) => {
          const isSelected = day.dateKey === selectedDateKey;
          const style = getHeatmapStyle(day);

          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onSelectDate?.(day.dateKey)}
              className="aspect-square rounded-2xl border p-1.5 flex flex-col items-center justify-center relative transition-all cursor-pointer hover:scale-[1.03]"
              style={{
                backgroundColor: style.bg,
                color: style.text,
                borderColor: isSelected ? '#4A4A4A' : style.border,
                boxShadow: isSelected ? '0 0 0 2px #4A4A4A' : 'none',
              }}
              title={`${day.dateKey}: ${
                day.isFuture ? 'Upcoming' : `${day.percentage}% (${day.completed}/${day.total})`
              }`}
            >
              <span className="text-xs sm:text-sm font-semibold leading-none">
                {day.dayNum}
              </span>
              {!day.isFuture && day.total > 0 && (
                <span className="text-[10px] opacity-85 mt-1 hidden sm:inline">
                  {day.percentage}%
                </span>
              )}
              {day.isToday && (
                <span
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: style.text === '#FFFFFF' ? '#FFFFE3' : '#4A4A4A',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Heatmap Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
        <span>Click any date to inspect or correct routine records</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span
            className="w-4 h-4 rounded-md inline-block border"
            style={{ backgroundColor: 'rgba(74, 74, 74, 0.12)', borderColor: 'rgba(74,74,74,0.2)' }}
            title="0%"
          />
          <span
            className="w-4 h-4 rounded-md inline-block"
            style={{ backgroundColor: 'rgba(203, 203, 203, 0.5)' }}
            title="1–44%"
          />
          <span
            className="w-4 h-4 rounded-md inline-block"
            style={{ backgroundColor: 'rgba(109, 129, 150, 0.32)' }}
            title="45–74%"
          />
          <span
            className="w-4 h-4 rounded-md inline-block"
            style={{ backgroundColor: 'rgba(109, 129, 150, 0.65)' }}
            title="75–99%"
          />
          <span
            className="w-4 h-4 rounded-md inline-block"
            style={{ backgroundColor: '#6D8196' }}
            title="100%"
          />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
