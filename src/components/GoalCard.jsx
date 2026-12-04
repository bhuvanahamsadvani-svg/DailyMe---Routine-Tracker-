import { Calendar, CheckCircle2, Edit3, Minus, Plus, Trash2 } from 'lucide-react';
import ProgressBar from './ProgressBar';

export default function GoalCard({ goal, onUpdateProgress, onToggleComplete, onEdit, onDelete }) {
  const target = Math.max(1, Number(goal.targetValue) || 1);
  const current = Math.max(0, Number(goal.currentValue) || 0);
  const pct = goal.completed ? 100 : Math.min(100, Math.round((current / target) * 100));

  const deadlineLabel = goal.deadline
    ? new Date(`${goal.deadline}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No deadline';

  return (
    <div
      className="dm-card dm-card-interactive p-5 flex flex-col justify-between gap-4"
      style={{
        backgroundColor: goal.completed ? 'var(--bg-surface-tinted)' : 'var(--bg-surface)',
      }}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              {goal.category}
            </span>
            {goal.completed && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: '#6D8196',
                  color: '#FFFFFF',
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Achieved
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit?.(goal)}
              className="p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              aria-label={`Edit goal ${goal.title}`}
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(goal.id)}
              className="p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              aria-label={`Delete goal ${goal.title}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <h3
            className="text-base font-bold font-display leading-snug"
            style={{ color: 'var(--text-primary)' }}
          >
            {goal.title}
          </h3>
          {goal.description && (
            <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {goal.description}
            </p>
          )}
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-xs font-medium mb-2">
            <span style={{ color: 'var(--text-secondary)' }}>
              {current} / {target} {goal.unit}
            </span>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {pct}%
            </span>
          </div>
          <ProgressBar value={pct} />
        </div>
      </div>

      <div
        className="pt-3 border-t flex flex-wrap items-center justify-between gap-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <span
          className="inline-flex items-center gap-1.5 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
          Due {deadlineLabel}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateProgress?.(goal.id, Math.max(0, current - 1))}
            disabled={current <= 0}
            className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
            aria-label="Decrease progress"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onUpdateProgress?.(goal.id, Math.min(target, current + 1))}
            disabled={current >= target}
            className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
            aria-label="Increase progress"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onToggleComplete?.(goal)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
            style={{
              backgroundColor: goal.completed ? 'var(--bg-secondary-card)' : 'var(--accent-primary)',
              color: goal.completed ? 'var(--text-primary)' : '#FFFFFF',
            }}
          >
            {goal.completed ? 'Reopen' : 'Complete'}
          </button>
        </div>
      </div>
    </div>
  );
}
