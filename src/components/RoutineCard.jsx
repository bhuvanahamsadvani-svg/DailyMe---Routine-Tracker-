import { Bell, CheckCircle2, Clock, Edit3, Repeat, Trash2, XCircle } from 'lucide-react';
import { ROUTINE_STATUSES, WEEKDAYS } from '../data/mockData';
import { formatTime12h } from '../services/routineService';
import StatusBadge from './StatusBadge';

export default function RoutineCard({
  routine,
  mode = 'today', // 'today' | 'manage'
  onStatusChange,
  onEdit,
  onDelete,
  allowPending = true,
}) {
  const scheduleText =
    routine.frequency === 'DAILY'
      ? 'Every day'
      : WEEKDAYS.filter((w) => routine.weekdays?.includes(w.key))
          .map((w) => w.label)
          .join(', ');

  if (mode === 'manage') {
    return (
      <div className="dm-card dm-card-interactive p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              {routine.category}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onEdit?.(routine)}
                className="p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={`Edit ${routine.title}`}
                title="Edit routine"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(routine)}
                className="p-2 rounded-full hover:bg-[#4A4A4A]/10 transition-colors cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={`Delete ${routine.title}`}
                title="Delete routine"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <h3
              className="text-base font-semibold font-display leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {routine.title}
            </h3>
            {routine.description && (
              <p
                className="text-sm mt-1.5 leading-relaxed line-clamp-2"
                style={{ color: 'var(--text-secondary)' }}
              >
                {routine.description}
              </p>
            )}
          </div>
        </div>

        <div
          className="pt-3 border-t flex flex-wrap items-center gap-2 text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ backgroundColor: 'var(--bg-secondary-card)' }}
          >
            <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            {formatTime12h(routine.targetTime)}
          </span>

          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ backgroundColor: 'var(--bg-secondary-card)' }}
          >
            <Repeat className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            {scheduleText || 'Custom'}
          </span>

          {routine.reminderTime && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full"
              style={{ backgroundColor: 'var(--bg-main-subtle)' }}
            >
              <Bell className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
              {formatTime12h(routine.reminderTime)}
            </span>
          )}
        </div>
      </div>
    );
  }

  // 'today' / daily tracking mode
  const isCompleted = routine.status === ROUTINE_STATUSES.COMPLETED;

  return (
    <div
      className="dm-card p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-all"
      style={{
        backgroundColor: isCompleted ? 'var(--bg-surface-tinted)' : 'var(--bg-surface)',
        borderColor: isCompleted ? 'rgba(109, 129, 150, 0.4)' : 'var(--border-subtle)',
      }}
    >
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={() =>
            onStatusChange?.(
              routine.id,
              isCompleted ? ROUTINE_STATUSES.PENDING : ROUTINE_STATUSES.COMPLETED
            )
          }
          className="mt-0.5 sm:mt-0 w-9 h-9 rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer"
          style={{
            backgroundColor: isCompleted ? 'var(--accent-primary)' : 'var(--bg-main-subtle)',
            borderColor: isCompleted ? 'var(--accent-primary)' : 'var(--border-strong)',
            color: isCompleted ? '#FFFFFF' : 'var(--text-secondary)',
          }}
          aria-label={`Toggle completion for ${routine.title}`}
          title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
        >
          <CheckCircle2 className="w-4.5 h-4.5" />
        </button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4
              className={`text-sm sm:text-base font-semibold truncate ${
                isCompleted ? 'line-through opacity-75' : ''
              }`}
              style={{ color: 'var(--text-primary)' }}
            >
              {routine.title}
            </h4>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              {routine.category}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-3 mt-1 text-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              {formatTime12h(routine.targetTime)}
            </span>
            {routine.description && (
              <span className="hidden md:inline truncate max-w-md opacity-85">
                • {routine.description}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Status Badge + Interactive Status Switcher */}
      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-black/5">
        <StatusBadge status={routine.status} />

        <div
          className="inline-flex items-center p-1 rounded-full border gap-0.5"
          style={{
            backgroundColor: 'var(--bg-main-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
          role="group"
          aria-label={`Update status for ${routine.title}`}
        >
          <button
            type="button"
            onClick={() => onStatusChange?.(routine.id, ROUTINE_STATUSES.COMPLETED)}
            className="px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1"
            style={{
              backgroundColor:
                routine.status === ROUTINE_STATUSES.COMPLETED
                  ? 'var(--accent-primary)'
                  : 'transparent',
              color:
                routine.status === ROUTINE_STATUSES.COMPLETED
                  ? '#FFFFFF'
                  : 'var(--text-secondary)',
            }}
            title="Mark Completed"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Done</span>
          </button>

          {allowPending && (
            <button
              type="button"
              onClick={() => onStatusChange?.(routine.id, ROUTINE_STATUSES.PENDING)}
              className="px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1"
              style={{
                backgroundColor:
                  routine.status === ROUTINE_STATUSES.PENDING ? '#FFFFFF' : 'transparent',
                color:
                  routine.status === ROUTINE_STATUSES.PENDING
                    ? 'var(--text-primary)'
                    : 'var(--text-secondary)',
                boxShadow:
                  routine.status === ROUTINE_STATUSES.PENDING
                    ? '0 1px 3px rgba(74,74,74,0.12)'
                    : 'none',
              }}
              title="Mark Pending"
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Pending</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onStatusChange?.(routine.id, ROUTINE_STATUSES.MISSED)}
            className="px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1"
            style={{
              backgroundColor:
                routine.status === ROUTINE_STATUSES.MISSED ? '#4A4A4A' : 'transparent',
              color:
                routine.status === ROUTINE_STATUSES.MISSED
                  ? '#FFFFE3'
                  : 'var(--text-secondary)',
            }}
            title="Mark Missed"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Missed</span>
          </button>
        </div>
      </div>
    </div>
  );
}
