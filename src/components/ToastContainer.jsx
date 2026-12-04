import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useDailyMe } from '../context/DailyMeContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useDailyMe();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        const Icon = isError ? AlertCircle : isInfo ? Info : CheckCircle2;

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg border transition-all"
            style={{
              backgroundColor: isError ? '#4A4A4A' : '#FFFFFF',
              color: isError ? '#FFFFE3' : '#4A4A4A',
              borderColor: isError ? '#4A4A4A' : 'var(--border-strong)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <Icon
                className="w-4 h-4 shrink-0"
                style={{ color: isError ? '#FFFFE3' : '#6D8196' }}
              />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
