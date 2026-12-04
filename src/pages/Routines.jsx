import { Plus, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import AddRoutineModal from '../components/AddRoutineModal';
import RoutineCard from '../components/RoutineCard';
import { useDailyMe } from '../context/DailyMeContext';
import { CATEGORIES } from '../data/mockData';
import { isRoutineScheduledForDate } from '../services/routineService';

export default function Routines() {
  const { todayDate, routines, addRoutine, updateRoutine, deleteRoutine, searchQuery } = useDailyMe();

  const [localSearch, setLocalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [scheduleFilter, setScheduleFilter] = useState('ALL'); // ALL | DAILY | WEEKDAYS | TODAY
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [routineToDelete, setRoutineToDelete] = useState(null);

  const effectiveQuery = (localSearch || searchQuery).trim().toLowerCase();

  const filteredRoutines = useMemo(() => {
    return routines
      .filter((r) => {
        if (selectedCategory !== 'ALL' && r.category !== selectedCategory) return false;
        if (scheduleFilter === 'DAILY' && r.frequency !== 'DAILY') return false;
        if (scheduleFilter === 'WEEKDAYS' && r.frequency !== 'WEEKDAYS') return false;
        if (scheduleFilter === 'TODAY' && !isRoutineScheduledForDate(r, todayDate)) return false;

        if (effectiveQuery) {
          const hay = `${r.title} ${r.description || ''} ${r.category}`.toLowerCase();
          if (!hay.includes(effectiveQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => (a.targetTime || '00:00').localeCompare(b.targetTime || '00:00'));
  }, [routines, selectedCategory, scheduleFilter, effectiveQuery, todayDate]);

  const handleSave = (payload) => {
    if (editingRoutine) {
      updateRoutine(editingRoutine.id, payload);
    } else {
      addRoutine(payload);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Action & Search Bar */}
      <section className="dm-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Routine Library
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Manage your daily and weekday habits ({routines.length} total configured).
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingRoutine(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer hover:opacity-95 shrink-0"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Routine</span>
          </button>
        </div>

        {/* Search + Schedule Filter */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search routines by name, category, or note..."
              className="dm-input pr-9 rounded-full"
              style={{ borderRadius: '9999px' }}
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/5 cursor-pointer"
                aria-label="Clear routine search"
              >
                <X className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 mr-1 hidden sm:inline" style={{ color: 'var(--text-muted)' }} />
            {[
              { key: 'ALL', label: 'All Schedules' },
              { key: 'TODAY', label: 'Scheduled Today' },
              { key: 'DAILY', label: 'Every Day' },
              { key: 'WEEKDAYS', label: 'Selected Weekdays' },
            ].map((item) => {
              const active = scheduleFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setScheduleFilter(item.key)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? '#4A4A4A' : 'var(--bg-secondary-card)',
                    color: active ? '#FFFFE3' : 'var(--text-primary)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {['ALL', ...CATEGORIES].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                {category === 'ALL' ? 'All Categories' : category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Routine Cards Grid */}
      {filteredRoutines.length === 0 ? (
        <section className="dm-card p-10 text-center space-y-3">
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            No routines found
          </p>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Try adjusting your search or category filter, or create a new routine to build your schedule.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setScheduleFilter('ALL');
              setLocalSearch('');
            }}
            className="px-5 py-2 rounded-full text-xs font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRoutines.map((routine) => (
            <RoutineCard
              key={routine.id}
              routine={routine}
              mode="manage"
              onEdit={(r) => {
                setEditingRoutine(r);
                setModalOpen(true);
              }}
              onDelete={(r) => setRoutineToDelete(r)}
            />
          ))}
        </section>
      )}

      {/* Add / Edit Modal */}
      <AddRoutineModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingRoutine(null);
        }}
        onSave={handleSave}
        editingRoutine={editingRoutine}
      />

      {/* Delete Confirmation Modal */}
      {routineToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#4A4A4A]/50 backdrop-blur-[2px]"
            onClick={() => setRoutineToDelete(null)}
          />
          <div
            className="relative z-10 w-full max-w-sm rounded-3xl border p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-modal)',
            }}
          >
            <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Delete Routine?
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Are you sure you want to remove{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{routineToDelete.title}</strong>?
              You can always create a new routine later.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRoutineToDelete(null)}
                className="px-4 py-2 rounded-full text-sm font-medium border cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteRoutine(routineToDelete.id);
                  setRoutineToDelete(null);
                }}
                className="px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: '#4A4A4A', color: '#FFFFE3' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
