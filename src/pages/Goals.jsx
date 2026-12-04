import { CheckCircle2, Plus, Target, TrendingUp, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import GoalCard from '../components/GoalCard';
import StatCard from '../components/StatCard';
import { useDailyMe } from '../context/DailyMeContext';
import { CATEGORIES, formatDateKey } from '../data/mockData';

const DEFAULT_GOAL_FORM = {
  title: '',
  description: '',
  category: 'Personal',
  targetValue: 30,
  currentValue: 0,
  unit: 'days',
  deadline: formatDateKey(new Date(Date.now() + 30 * 86400000)),
};

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, searchQuery } = useDailyMe();

  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | ACTIVE | COMPLETED
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(DEFAULT_GOAL_FORM);
  const [errors, setErrors] = useState({});

  const filteredGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return goals.filter((g) => {
      if (statusFilter === 'ACTIVE' && g.completed) return false;
      if (statusFilter === 'COMPLETED' && !g.completed) return false;
      if (categoryFilter !== 'ALL' && g.category !== categoryFilter) return false;
      if (q) {
        const hay = `${g.title} ${g.description || ''} ${g.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [goals, statusFilter, categoryFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter((g) => g.completed).length;
    const active = total - completed;
    const avgPct =
      total > 0
        ? Math.round(
            goals.reduce((acc, g) => {
              if (g.completed) return acc + 100;
              const pct = Math.min(100, (Number(g.currentValue) / Math.max(1, Number(g.targetValue))) * 100);
              return acc + pct;
            }, 0) / total
          )
        : 0;
    return { total, completed, active, avgPct };
  }, [goals]);

  const openCreateModal = () => {
    setEditingGoal(null);
    setForm(DEFAULT_GOAL_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title || '',
      description: goal.description || '',
      category: goal.category || 'Personal',
      targetValue: goal.targetValue ?? 10,
      currentValue: goal.currentValue ?? 0,
      unit: goal.unit || 'steps',
      deadline: goal.deadline || formatDateKey(new Date()),
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Goal title is required.';
    if (Number(form.targetValue) <= 0) next.targetValue = 'Target must be greater than 0.';
    if (Number(form.currentValue) < 0) next.currentValue = 'Current value cannot be negative.';
    if (!form.unit.trim()) next.unit = 'Specify a measurable unit (e.g., books, km, days).';
    if (!form.deadline) next.deadline = 'Please choose a target deadline.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      targetValue: Number(form.targetValue),
      currentValue: Number(form.currentValue),
      unit: form.unit.trim(),
      deadline: form.deadline,
    };

    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Goal Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Goals"
          value={stats.active}
          subtitle={`${stats.total} total personal goals`}
          icon={Target}
        />
        <StatCard
          title="Achieved Goals"
          value={stats.completed}
          subtitle="Completed milestones"
          icon={CheckCircle2}
        />
        <StatCard
          title="Overall Goal Progress"
          value={`${stats.avgPct}%`}
          subtitle="Average completion across goals"
          icon={TrendingUp}
          progressValue={stats.avgPct}
        />
      </section>

      {/* Filter & Create Header */}
      <section className="dm-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Personal Development Goals
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Set measurable targets, track milestones, and celebrate steady growth.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer hover:opacity-95 shrink-0"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
          >
            <Plus className="w-4 h-4" />
            <span>New Goal</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'ALL', label: 'All Goals' },
              { key: 'ACTIVE', label: 'In Progress' },
              { key: 'COMPLETED', label: 'Completed' },
            ].map((item) => {
              const active = statusFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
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

          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', ...CATEGORIES].map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className="px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Goals Grid */}
      {filteredGoals.length === 0 ? (
        <section className="dm-card p-10 text-center space-y-3">
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            No goals match your current filters
          </p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Create a measurable goal to align your daily routines with long-term growth.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onUpdateProgress={(id, nextVal) =>
                updateGoal(id, {
                  currentValue: nextVal,
                  completed: nextVal >= Number(goal.targetValue),
                })
              }
              onToggleComplete={(g) =>
                updateGoal(g.id, {
                  completed: !g.completed,
                  currentValue: !g.completed ? g.targetValue : Math.min(g.currentValue, g.targetValue),
                })
              }
              onEdit={openEditModal}
              onDelete={deleteGoal}
            />
          ))}
        </section>
      )}

      {/* Goal Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#4A4A4A]/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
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
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  {editingGoal ? 'Edit Goal' : 'Create Personal Goal'}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Define a clear outcome, deadline, and measurable target.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Goal Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Meditate 30 Mornings in a Row"
                  className="dm-input"
                />
                {errors.title && <p className="text-xs mt-1 font-medium">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Why does this goal matter to you?"
                  className="dm-input resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="dm-input"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">Deadline *</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="dm-input"
                  />
                  {errors.deadline && <p className="text-xs mt-1 font-medium">{errors.deadline}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Current *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.currentValue}
                    onChange={(e) => setForm({ ...form, currentValue: e.target.value })}
                    className="dm-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Target *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.targetValue}
                    onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                    className="dm-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Unit *</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="days, km..."
                    className="dm-input"
                  />
                </div>
              </div>
              {(errors.targetValue || errors.currentValue || errors.unit) && (
                <p className="text-xs font-medium">
                  {errors.targetValue || errors.currentValue || errors.unit}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-sm font-medium border cursor-pointer"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
                >
                  {editingGoal ? 'Save Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
