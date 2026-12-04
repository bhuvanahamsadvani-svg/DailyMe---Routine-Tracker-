import { BookOpen, Edit3, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDailyMe } from '../context/DailyMeContext';

const MOODS = ['Focused', 'Calm', 'Energized', 'Reflective', 'Grateful'];

export default function Journal() {
  const {
    todayKey,
    journalEntries,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    searchQuery,
  } = useDailyMe();

  const [localSearch, setLocalSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedId, setSelectedId] = useState(() => journalEntries[0]?.id || null);
  const [isComposing, setIsComposing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(() => ({
    date: todayKey,
    title: '',
    mood: 'Focused',
    content: '',
    gratitude: '',
  }));
  const [formError, setFormError] = useState('');

  const effectiveSearch = (localSearch || searchQuery).trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    return journalEntries.filter((entry) => {
      if (dateFilter && entry.date !== dateFilter) return false;
      if (effectiveSearch) {
        const hay = `${entry.title} ${entry.content} ${entry.gratitude || ''} ${entry.mood}`.toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [journalEntries, dateFilter, effectiveSearch]);

  const activeEntry = useMemo(
    () =>
      filteredEntries.find((e) => e.id === selectedId) ||
      journalEntries.find((e) => e.id === selectedId) ||
      filteredEntries[0] ||
      null,
    [filteredEntries, journalEntries, selectedId]
  );

  const startNewEntry = () => {
    setEditingId(null);
    setForm({
      date: dateFilter || todayKey,
      title: '',
      mood: 'Focused',
      content: '',
      gratitude: '',
    });
    setFormError('');
    setIsComposing(true);
  };

  const startEditEntry = (entry) => {
    setEditingId(entry.id);
    setForm({
      date: entry.date,
      title: entry.title,
      mood: entry.mood || 'Focused',
      content: entry.content,
      gratitude: entry.gratitude || '',
    });
    setFormError('');
    setIsComposing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      setFormError('Please provide both a reflection title and your journal notes.');
      return;
    }

    if (editingId) {
      await updateJournalEntry(editingId, {
        date: form.date,
        title: form.title.trim(),
        mood: form.mood,
        content: form.content.trim(),
        gratitude: form.gratitude.trim(),
      });
      setSelectedId(editingId);
    } else {
      const created = await addJournalEntry({
        date: form.date,
        title: form.title.trim(),
        mood: form.mood,
        content: form.content.trim(),
        gratitude: form.gratitude.trim(),
      });
      if (created?.id) setSelectedId(created.id);
    }
    setIsComposing(false);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    deleteJournalEntry(id);
    if (selectedId === id) {
      const remaining = journalEntries.filter((e) => e.id !== id);
      setSelectedId(remaining[0]?.id || null);
    }
    setIsComposing(false);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Bar */}
      <section className="dm-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
            Daily Reflection Journal
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Capture daily wins, mindfulness reflections, and lessons learned ({journalEntries.length}{' '}
            entries).
          </p>
        </div>

        <button
          type="button"
          onClick={startNewEntry}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer hover:opacity-95 shrink-0"
          style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
        >
          <Plus className="w-4 h-4" />
          <span>New Entry</span>
        </button>
      </section>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Search, Date Selector & Previous Entries */}
        <aside className="lg:col-span-4 dm-card p-4 sm:p-5 space-y-4">
          <div className="space-y-2.5">
            <div className="relative">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search journal entries..."
                className="dm-input pr-8"
                style={{ borderRadius: '9999px' }}
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="dm-input text-xs"
                  aria-label="Filter journal by date"
                />
              </div>
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="px-3 py-2 rounded-full text-xs font-medium border cursor-pointer"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  All
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredEntries.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  No entries found
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Create a fresh reflection for this date.
                </p>
              </div>
            ) : (
              filteredEntries.map((entry) => {
                const isActive = !isComposing && activeEntry?.id === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(entry.id);
                      setIsComposing(false);
                    }}
                    className="w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer"
                    style={{
                      backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-surface-tinted)',
                      borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                        {new Date(`${entry.date}T00:00:00`).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--bg-secondary-card)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {entry.mood}
                      </span>
                    </div>
                    <h4
                      className="text-sm font-bold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {entry.title}
                    </h4>
                    <p
                      className="text-xs mt-1 line-clamp-2 leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {entry.content}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: Reading / Writing Workspace */}
        <section className="lg:col-span-8 dm-card p-6 sm:p-8 min-h-[500px]">
          {isComposing ? (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  {editingId ? 'Edit Journal Entry' : 'Write Today’s Reflection'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setIsComposing(false);
                    setEditingId(null);
                  }}
                  className="px-4 py-1.5 rounded-full text-xs font-medium border cursor-pointer"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Entry Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="dm-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">Mindset / Mood</label>
                  <div className="flex flex-wrap gap-1.5">
                    {MOODS.map((m) => {
                      const active = form.mood === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setForm({ ...form, mood: m })}
                          className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                            color: active ? '#FFFFFF' : 'var(--text-secondary)',
                          }}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Reflection Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    if (formError) setFormError('');
                  }}
                  placeholder="Give today’s reflection a concise headline..."
                  className="dm-input text-base font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Journal Notes *</label>
                <textarea
                  rows={8}
                  value={form.content}
                  onChange={(e) => {
                    setForm({ ...form, content: e.target.value });
                    if (formError) setFormError('');
                  }}
                  placeholder="What went well today? What challenged you, and what will you carry into tomorrow?"
                  className="dm-input leading-relaxed text-[15px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Gratitude Note <span className="font-normal opacity-70">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={form.gratitude}
                  onChange={(e) => setForm({ ...form, gratitude: e.target.value })}
                  placeholder="One thing you are genuinely grateful for today..."
                  className="dm-input"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium" style={{ color: '#4A4A4A' }}>
                  {formError}
                </p>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-sm font-semibold shadow-sm cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
                >
                  {editingId ? 'Save Updates' : 'Publish Entry'}
                </button>
              </div>
            </form>
          ) : activeEntry ? (
            <article className="space-y-6">
              <div
                className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      {new Date(`${activeEntry.date}T00:00:00`).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-secondary-card)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Mood: {activeEntry.mood}
                    </span>
                  </div>
                  <h3
                    className="text-2xl font-bold font-display tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {activeEntry.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditEntry(activeEntry)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border hover:bg-black/5 cursor-pointer"
                    style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(activeEntry.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border hover:bg-black/5 cursor-pointer"
                    style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div
                className="text-[15px] sm:text-base leading-8 whitespace-pre-line"
                style={{ color: 'var(--text-primary)' }}
              >
                {activeEntry.content}
              </div>

              {activeEntry.gratitude && (
                <div
                  className="rounded-2xl p-4 sm:p-5 border"
                  style={{
                    backgroundColor: 'var(--bg-main-subtle)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-primary)' }}>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gratitude Highlight</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {activeEntry.gratitude}
                  </p>
                </div>
              )}
            </article>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-16 text-center space-y-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                Start Your Daily Reflection
              </h3>
              <p className="text-sm max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                Select an entry from the list or write a new reflection to preserve your thoughts.
              </p>
              <button
                type="button"
                onClick={startNewEntry}
                className="px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
              >
                Write First Entry
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
