import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  Quote,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AddRoutineModal from '../components/AddRoutineModal';
import ProgressBar, { CircularProgress } from '../components/ProgressBar';
import RoutineCard from '../components/RoutineCard';
import StatCard from '../components/StatCard';
import WeeklyChart from '../components/WeeklyChart';
import { useDailyMe } from '../context/DailyMeContext';
import { MOTIVATIONAL_QUOTES, ROUTINE_STATUSES } from '../data/mockData';
import { computeWeeklyReport, formatTime12h } from '../services/routineService';

export default function Dashboard() {
  const {
    todayDate,
    routines,
    records,
    todaySummary,
    currentStreak,
    settings,
    updateRoutineStatus,
    addRoutine,
  } = useDailyMe();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const weeklyOverview = useMemo(
    () => computeWeeklyReport(routines, records, 0),
    [routines, records]
  );

  const currentDateText = todayDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const filteredTodayItems = useMemo(() => {
    if (statusFilter === 'ALL') return todaySummary.items;
    return todaySummary.items.filter((item) => item.status === statusFilter);
  }, [todaySummary.items, statusFilter]);

  const upcomingRoutines = useMemo(
    () =>
      todaySummary.items
        .filter((item) => item.status === ROUTINE_STATUSES.PENDING)
        .slice(0, 4),
    [todaySummary.items]
  );

  const activeQuote = MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting Hero Banner */}
      <section
        className="dm-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>{currentDateText}</span>
          </div>
          <h2
            className="text-2xl sm:text-3xl font-bold font-display tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Good morning! Let&apos;s make today count.
          </h2>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            You have {todaySummary.total} scheduled routines today — {todaySummary.completed}{' '}
            completed and {todaySummary.pending} remaining.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer hover:opacity-95"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
          >
            <Plus className="w-4 h-4" />
            <span>Quick Routine</span>
          </button>
          <Link
            to="/weekly-report"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-colors hover:bg-black/5"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <span>Weekly Insights</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Four Key Statistic Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Daily Progress"
          value={`${todaySummary.percentage}%`}
          subtitle={`${todaySummary.completed} of ${todaySummary.total} routines done`}
          icon={TrendingUp}
          progressValue={todaySummary.percentage}
          badgeText={todaySummary.percentage >= 80 ? 'On track' : 'In progress'}
        />
        <StatCard
          title="Completed"
          value={todaySummary.completed}
          subtitle="Routines finished today"
          icon={CheckCircle2}
          badgeText="Today"
        />
        <StatCard
          title="Pending"
          value={todaySummary.pending}
          subtitle="Scheduled tasks remaining"
          icon={Clock}
          badgeText={todaySummary.pending === 0 ? 'All clear' : 'Active'}
        />
        <StatCard
          title="Current Streak"
          value={`${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`}
          subtitle={`Target ≥ ${settings?.profile?.dailyTargetPercent || 70}% daily`}
          icon={Flame}
          badgeText="Consistency"
        />
      </section>

      {/* Main Content Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Today's Routines + Weekly Overview */}
        <div className="xl:col-span-8 space-y-6">
          {/* Today's Routines */}
          <section className="dm-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  Today&apos;s Routines
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Update each routine&apos;s status as you progress through your day.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'ALL', label: `All (${todaySummary.total})` },
                  { key: ROUTINE_STATUSES.COMPLETED, label: `Completed (${todaySummary.completed})` },
                  { key: ROUTINE_STATUSES.PENDING, label: `Pending (${todaySummary.pending})` },
                  { key: ROUTINE_STATUSES.MISSED, label: `Missed (${todaySummary.missed})` },
                ].map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? 'var(--accent-primary)'
                          : 'var(--bg-secondary-card)',
                        color: active ? '#FFFFFF' : 'var(--text-primary)',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredTodayItems.length === 0 ? (
              <div
                className="rounded-2xl border border-dashed p-8 text-center"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  No routines match this filter for today.
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Switch filters or add a new routine in My Routines.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTodayItems.map((routine) => (
                  <RoutineCard
                    key={routine.id}
                    routine={routine}
                    mode="today"
                    onStatusChange={(id, status) =>
                      updateRoutineStatus(todaySummary.dateKey, id, status)
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Weekly Overview Chart */}
          <section className="dm-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  Weekly Overview
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Completion percentage across Monday – Sunday ({weeklyOverview.rangeLabel})
                </p>
              </div>

              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                Avg {weeklyOverview.averageDailyCompletion}%
              </span>
            </div>

            <WeeklyChart data={weeklyOverview.days} height={240} />
          </section>
        </div>

        {/* Right Column: Daily Progress Ring + Upcoming Routines + Daily Motivation */}
        <div className="xl:col-span-4 space-y-6">
          {/* Daily Progress Widget */}
          <section className="dm-card p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                Daily Progress
              </h3>
              <span
                className="px-2.5 py-1 rounded-full text-xs font-medium"
                style={{ backgroundColor: 'var(--bg-secondary-card)', color: 'var(--text-primary)' }}
              >
                Live
              </span>
            </div>

            <div className="flex flex-col items-center py-2">
              <CircularProgress value={todaySummary.percentage} size={136} strokeWidth={11} />
            </div>

            <ProgressBar
              value={todaySummary.percentage}
              showLabel
              label="Today’s Completion Rate"
            />

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div
                className="rounded-2xl p-2.5"
                style={{ backgroundColor: 'var(--accent-softer)' }}
              >
                <p className="text-base font-bold font-display" style={{ color: 'var(--accent-primary)' }}>
                  {todaySummary.completed}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Completed
                </p>
              </div>
              <div
                className="rounded-2xl p-2.5"
                style={{ backgroundColor: 'var(--bg-main-subtle)' }}
              >
                <p className="text-base font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  {todaySummary.pending}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Pending
                </p>
              </div>
              <div
                className="rounded-2xl p-2.5"
                style={{ backgroundColor: 'var(--bg-secondary-card)' }}
              >
                <p className="text-base font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  {todaySummary.missed}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Missed
                </p>
              </div>
            </div>
          </section>

          {/* Upcoming Routines */}
          <section className="dm-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                  Upcoming Routines
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Remaining scheduled items for today
                </p>
              </div>
              <Link
                to="/routines"
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Manage
              </Link>
            </div>

            {upcomingRoutines.length === 0 ? (
              <div
                className="rounded-2xl p-5 text-center"
                style={{ backgroundColor: 'var(--bg-main-subtle)' }}
              >
                <Sparkles className="w-5 h-5 mx-auto mb-1.5" style={{ color: 'var(--accent-primary)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Nothing left pending!
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Great discipline today.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingRoutines.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border"
                    style={{
                      backgroundColor: 'var(--bg-surface-tinted)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="min-w-0">
                      <p
                        className="text-sm font-semibold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span>{formatTime12h(item.targetTime)}</span>
                        <span>•</span>
                        <span>{item.category}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateRoutineStatus(
                          todaySummary.dateKey,
                          item.id,
                          ROUTINE_STATUSES.COMPLETED
                        )
                      }
                      className="px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      Done
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Daily Motivation */}
          {(settings?.theme?.showMotivationalBanner ?? true) && (
            <section
              className="rounded-3xl p-5 sm:p-6 border space-y-3"
              style={{
                backgroundColor: '#4A4A4A',
                borderColor: '#4A4A4A',
                color: '#FFFFE3',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-[#FFFFE3]">
                  <Quote className="w-3 h-3" />
                  Daily Motivation
                </span>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Next motivational quote"
                  title="Next quote"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#CBCBCB]" />
                </button>
              </div>
              <p className="text-sm sm:text-base font-medium leading-relaxed text-[#FFFFE3]">
                “{activeQuote.quote}”
              </p>
              <p className="text-xs font-medium text-[#CBCBCB]">— {activeQuote.author}</p>
            </section>
          )}
        </div>
      </div>

      <AddRoutineModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={addRoutine}
      />
    </div>
  );
}
