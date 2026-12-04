import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MonthlyCalendar from '../components/MonthlyCalendar';
import RoutineCard from '../components/RoutineCard';
import StatCard from '../components/StatCard';
import { useDailyMe } from '../context/DailyMeContext';
import { formatDateKey } from '../data/mockData';
import { computeMonthlyReport, getDayRoutineDetails } from '../services/routineService';

function MonthlyTrendTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-2xl border px-3.5 py-2.5 shadow-lg text-xs"
      style={{
        backgroundColor: '#FFFFFF',
        borderColor: 'var(--border-strong)',
        color: '#4A4A4A',
      }}
    >
      <p className="font-semibold mb-1">{d.dateKey}</p>
      <p style={{ color: '#6D8196' }}>Completion: {d.percentage}%</p>
      <p style={{ color: 'var(--text-secondary)' }}>
        {d.completed} of {d.total} completed
      </p>
    </div>
  );
}

export default function MonthlyReport() {
  const { todayDate: today, routines, records, settings, updateRoutineStatus } = useDailyMe();
  const [viewMonth, setViewMonth] = useState(() => ({
    year: today.getFullYear(),
    monthIndex: today.getMonth(),
  }));
  const [selectedDateKey, setSelectedDateKey] = useState(() => formatDateKey(today));

  const report = useMemo(
    () =>
      computeMonthlyReport(
        routines,
        records,
        viewMonth.year,
        viewMonth.monthIndex,
        settings?.profile?.dailyTargetPercent || 70
      ),
    [routines, records, viewMonth.year, viewMonth.monthIndex, settings?.profile?.dailyTargetPercent]
  );

  const selectedDayDetails = useMemo(
    () => getDayRoutineDetails(routines, records, selectedDateKey),
    [routines, records, selectedDateKey]
  );

  const shiftMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.monthIndex + delta, 1);
      const nextKey = formatDateKey(next);
      setSelectedDateKey(
        next.getFullYear() === today.getFullYear() && next.getMonth() === today.getMonth()
          ? formatDateKey(today)
          : nextKey
      );
      return { year: next.getFullYear(), monthIndex: next.getMonth() };
    });
  };

  const isCurrentMonth =
    viewMonth.year === today.getFullYear() && viewMonth.monthIndex === today.getMonth();

  return (
    <div className="space-y-6 pb-8">
      {/* Month Navigation Header */}
      <section className="dm-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
            Monthly Performance &amp; Heatmap
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {report.monthLabel} {isCurrentMonth ? '• Current Month' : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border hover:bg-black/5 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Month</span>
          </button>

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => {
                setViewMonth({ year: today.getFullYear(), monthIndex: today.getMonth() });
                setSelectedDateKey(formatDateKey(today));
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              This Month
            </button>
          )}

          <button
            type="button"
            onClick={() => shiftMonth(1)}
            disabled={isCurrentMonth}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border hover:bg-black/5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <span>Next Month</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Monthly Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Completion"
          value={`${report.monthlyCompletionPct}%`}
          subtitle={`${report.totalCompleted} of ${report.totalScheduled} scheduled`}
          icon={CalendarDays}
          progressValue={report.monthlyCompletionPct}
        />
        <StatCard
          title="Total Completed"
          value={report.totalCompleted}
          subtitle="Completed routines this month"
          icon={CheckCircle2}
        />
        <StatCard
          title="Total Missed"
          value={report.totalMissed}
          subtitle="Missed occurrences this month"
          icon={XCircle}
        />
        <StatCard
          title="Longest Streak"
          value={`${report.longestStreak} ${report.longestStreak === 1 ? 'day' : 'days'}`}
          subtitle="Consecutive target days in month"
          icon={Flame}
        />
      </section>

      {/* Most Consistent Routine + Previous Month Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="dm-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Most Consistent Routine
              </p>
              <p className="text-base font-bold font-display truncate mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {report.mostConsistentRoutine
                  ? report.mostConsistentRoutine.title
                  : 'No recorded data'}
              </p>
              {report.mostConsistentRoutine && (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {report.mostConsistentRoutine.completedCount} of{' '}
                  {report.mostConsistentRoutine.scheduledCount} days completed
                </p>
              )}
            </div>
          </div>
          {report.mostConsistentRoutine && (
            <span
              className="px-3.5 py-1.5 rounded-full text-sm font-bold shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
            >
              {report.mostConsistentRoutine.consistencyPct}%
            </span>
          )}
        </div>

        <div className="dm-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor:
                  report.comparisonDelta >= 0 ? 'var(--accent-soft)' : 'var(--bg-secondary-card)',
                color:
                  report.comparisonDelta >= 0 ? 'var(--accent-primary)' : 'var(--text-primary)',
              }}
            >
              {report.comparisonDelta >= 0 ? (
                <ArrowUpRight className="w-5 h-5" />
              ) : (
                <ArrowDownRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Previous-Month Comparison
              </p>
              <p className="text-base font-bold font-display mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {report.hasPrevMonthData
                  ? `${report.comparisonDelta >= 0 ? '+' : ''}${report.comparisonDelta}% vs ${report.prevMonthLabel}`
                  : `No baseline in ${report.prevMonthLabel}`}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {report.hasPrevMonthData
                  ? `${report.prevMonthLabel}: ${report.prevMonthPct}% completion`
                  : 'Complete routines across months to unlock comparison'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Calendar Heatmap + Selected Date Record Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 dm-card p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Interactive Consistency Calendar
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Darker Dusty Blue shades represent higher daily completion rates.
            </p>
          </div>

          <MonthlyCalendar
            leadingEmptySlots={report.leadingEmptySlots}
            calendarDays={report.calendarDays}
            selectedDateKey={selectedDateKey}
            onSelectDate={setSelectedDateKey}
          />
        </div>

        {/* Selected Date Routine Inspector */}
        <div className="xl:col-span-5 dm-card p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Daily Record Inspector
              </p>
              <h3 className="text-lg font-bold font-display mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {new Date(`${selectedDateKey}T00:00:00`).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h3>
            </div>

            {!selectedDayDetails.isFuture && (
              <span
                className="px-3 py-1 rounded-full text-xs font-bold shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                {selectedDayDetails.percentage}%
              </span>
            )}
          </div>

          {selectedDayDetails.isFuture ? (
            <div
              className="rounded-2xl p-6 text-center"
              style={{ backgroundColor: 'var(--bg-main-subtle)' }}
            >
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Upcoming Date ({selectedDayDetails.total} scheduled)
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Routines scheduled for this day will become active once the date arrives.
              </p>
            </div>
          ) : selectedDayDetails.items.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center"
              style={{ backgroundColor: 'var(--bg-main-subtle)' }}
            >
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                No routines scheduled on this date.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
              {selectedDayDetails.items.map((item) => (
                <RoutineCard
                  key={item.id}
                  routine={item}
                  mode="today"
                  allowPending={selectedDayDetails.isToday}
                  onStatusChange={(id, status) =>
                    updateRoutineStatus(selectedDateKey, id, status)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Monthly Performance Trend Chart */}
      <section className="dm-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Monthly Performance Chart
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Day-by-day completion trajectory across {report.monthLabel}.
            </p>
          </div>
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: 'var(--bg-secondary-card)', color: 'var(--text-primary)' }}
          >
            {report.elapsedDays.length} tracked days
          </span>
        </div>

        {report.elapsedDays.length === 0 ? (
          <p className="text-sm py-10 text-center" style={{ color: 'var(--text-secondary)' }}>
            No tracked records available for {report.monthLabel} yet.
          </p>
        ) : (
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={report.elapsedDays}
                margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="monthlyDustyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6D8196" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6D8196" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(203, 203, 203, 0.55)"
                />
                <XAxis
                  dataKey="dayLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#686868', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#868686', fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={<MonthlyTrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="#6D8196"
                  strokeWidth={2.5}
                  fill="url(#monthlyDustyGradient)"
                  activeDot={{ r: 5, fill: '#4A4A4A', stroke: '#FFFFE3', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
