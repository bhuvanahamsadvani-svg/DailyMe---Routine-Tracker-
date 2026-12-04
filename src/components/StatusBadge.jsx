import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ROUTINE_STATUSES } from '../data/mockData';

const STATUS_META = {
  [ROUTINE_STATUSES.COMPLETED]: {
    label: 'Completed',
    Icon: CheckCircle2,
    bg: 'var(--status-completed-bg)',
    text: 'var(--status-completed-text)',
    border: 'var(--status-completed-border)',
  },
  [ROUTINE_STATUSES.PENDING]: {
    label: 'Pending',
    Icon: Clock,
    bg: 'var(--status-pending-bg)',
    text: 'var(--status-pending-text)',
    border: 'var(--status-pending-border)',
  },
  [ROUTINE_STATUSES.MISSED]: {
    label: 'Missed',
    Icon: XCircle,
    bg: 'var(--status-missed-bg)',
    text: 'var(--status-missed-text)',
    border: 'var(--status-missed-border)',
  },
};

export default function StatusBadge({ status = ROUTINE_STATUSES.PENDING, size = 'md' }) {
  const meta = STATUS_META[status] || STATUS_META[ROUTINE_STATUSES.PENDING];
  const { Icon } = meta;

  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs gap-1' : 'px-3 py-1 text-xs font-medium gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium whitespace-nowrap ${sizeClasses}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.text,
        borderColor: meta.border,
      }}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{meta.label}</span>
    </span>
  );
}
