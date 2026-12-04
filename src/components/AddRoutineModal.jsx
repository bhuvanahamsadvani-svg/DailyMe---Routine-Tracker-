import { X } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, WEEKDAYS } from '../data/mockData';

function getInitialForm(editingRoutine) {
  if (editingRoutine) {
    return {
      title: editingRoutine.title || '',
      description: editingRoutine.description || '',
      category: editingRoutine.category || 'Health',
      targetTime: editingRoutine.targetTime || '08:00',
      frequency: editingRoutine.frequency || 'DAILY',
      weekdays:
        editingRoutine.weekdays?.length > 0
          ? editingRoutine.weekdays
          : ['MON', 'TUE', 'WED', 'THU', 'FRI'],
      reminderTime: editingRoutine.reminderTime || '',
    };
  }
  return {
    title: '',
    description: '',
    category: 'Health',
    targetTime: '08:00',
    frequency: 'DAILY',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    reminderTime: '',
  };
}

function RoutineModalForm({ onClose, onSave, editingRoutine }) {
  const [form, setForm] = useState(() => getInitialForm(editingRoutine));
  const [errors, setErrors] = useState({});

  const toggleWeekday = (key) => {
    setForm((prev) => {
      const exists = prev.weekdays.includes(key);
      const nextDays = exists
        ? prev.weekdays.filter((d) => d !== key)
        : [...prev.weekdays, key];
      return { ...prev, weekdays: nextDays };
    });
    if (errors.weekdays) setErrors((e) => ({ ...e, weekdays: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Routine name is required.';
    } else if (form.title.trim().length < 3) {
      nextErrors.title = 'Please enter at least 3 characters.';
    }
    if (!form.targetTime) {
      nextErrors.targetTime = 'Please select a target time.';
    }
    if (form.frequency === 'WEEKDAYS' && form.weekdays.length === 0) {
      nextErrors.weekdays = 'Select at least one weekday.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      targetTime: form.targetTime,
      frequency: form.frequency,
      weekdays:
        form.frequency === 'DAILY'
          ? WEEKDAYS.map((w) => w.key)
          : form.weekdays,
      reminderTime: form.reminderTime || '',
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#4A4A4A]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-lg rounded-3xl border p-6 sm:p-7 max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-modal)',
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="routine-modal-title"
      >
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2
              id="routine-modal-title"
              className="text-xl font-bold font-display"
              style={{ color: 'var(--text-primary)' }}
            >
              {editingRoutine ? 'Edit Routine' : 'Create New Routine'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Design a repeatable habit with a clear time and schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Routine Name *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              placeholder="e.g., Morning Journaling & Tea"
              className="dm-input"
            />
            {errors.title && (
              <p className="text-xs mt-1 font-medium" style={{ color: '#4A4A4A' }}>
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional intention or checklist details..."
              className="dm-input resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="dm-input"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                Target Time *
              </label>
              <input
                type="time"
                value={form.targetTime}
                onChange={(e) => {
                  setForm({ ...form, targetTime: e.target.value });
                  if (errors.targetTime) setErrors({ ...errors, targetTime: undefined });
                }}
                className="dm-input"
              />
              {errors.targetTime && (
                <p className="text-xs mt-1 font-medium" style={{ color: '#4A4A4A' }}>
                  {errors.targetTime}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Frequency
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { value: 'DAILY', label: 'Every day' },
                { value: 'WEEKDAYS', label: 'Selected weekdays' },
              ].map((opt) => {
                const active = form.frequency === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, frequency: opt.value })}
                    className="py-2.5 px-4 rounded-full text-sm font-medium border transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-main-subtle)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? '#FFFFFF' : 'var(--text-primary)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {form.frequency === 'WEEKDAYS' && (
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                Select Weekdays *
              </label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const active = form.weekdays.includes(day.key);
                  return (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => toggleWeekday(day.key)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer"
                      style={{
                        backgroundColor: active ? '#4A4A4A' : 'var(--bg-surface)',
                        borderColor: active ? '#4A4A4A' : 'var(--border-strong)',
                        color: active ? '#FFFFE3' : 'var(--text-primary)',
                      }}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
              {errors.weekdays && (
                <p className="text-xs mt-1.5 font-medium" style={{ color: '#4A4A4A' }}>
                  {errors.weekdays}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Reminder Time <span className="font-normal opacity-70">(Optional)</span>
            </label>
            <input
              type="time"
              value={form.reminderTime}
              onChange={(e) => setForm({ ...form, reminderTime: e.target.value })}
              className="dm-input"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-sm font-medium border hover:bg-black/5 transition-colors cursor-pointer"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer shadow-sm hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#FFFFFF',
              }}
            >
              {editingRoutine ? 'Save Changes' : 'Add Routine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AddRoutineModal({ isOpen, onClose, onSave, editingRoutine }) {
  if (!isOpen) return null;
  return (
    <RoutineModalForm
      key={editingRoutine?.id || 'create-routine'}
      onClose={onClose}
      onSave={onSave}
      editingRoutine={editingRoutine}
    />
  );
}
