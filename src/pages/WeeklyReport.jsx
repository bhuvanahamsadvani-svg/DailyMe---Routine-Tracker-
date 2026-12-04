import {
  Award,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ProgressBar from '../components/ProgressBar';
import StatCard from '../components/StatCard';
import WeeklyChart from '../components/WeeklyChart';
import { useDailyMe } from '../context/DailyMeContext';
import { computeWeeklyReport } from '../services/routineService';

function RoutineConsistencyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div
      className="rounded-2xl border px-3.5 py-2.5 shadow-lg text-xs"
      style={{
        backgroundColor: '#FFFFFF',
        borderColor: 'var(--border-strong)',
        color: '#4A4A4A',
      }}
    >
      <p className="font-semibold mb-1">{item.title}</p>
      <p style={{ color: '#6D8196' }}>Consistency: {item.consistencyPct}%</p>
      <p style={{ color: 'var(--text-secondary)' }}>
        {item.completedCount} completed / {item.scheduledCount} scheduled
      </p>
    </div>
  );
}

export default function WeeklyReport() {
  const { routines, records } = useDailyMe();
  const [weekOffset, setWeekOffset] = useState(0);

  const report = useMemo(
    () => computeWeeklyReport(routines, records, weekOffset),
    [routines, records, weekOffset]
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Week Navigation Header */}
      <section className="dm-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
            Weekly Performance Analytics
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {report.rangeLabel} {weekOffset === 0 ? '• Current Week' : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border hover:bg-black/5 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Week</span>
          </button>

          {weekOffset !== 0 && (
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              This Week
            </button>
          )}

          <button
            type="button"
            onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
            disabled={weekOffset >= 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border hover:bg-black/5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <span>Next Week</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Core Weekly Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Weekly Completion"
          value={`${report.weeklyCompletionPct}%`}
          subtitle={`${report.totalCompleted} of ${report.totalScheduled} scheduled`}
          icon={BarChart3}
          progressValue={report.weeklyCompletionPct}
        />
        <StatCard
          title="Total Completed"
          value={report.totalCompleted}
          subtitle="Completed routine check-ins"
          icon={CheckCircle2}
          badgeText="Completed"
        />
        <StatCard
          title="Total Missed"
          value={report.totalMissed}
          subtitle="Unfinished past routines"
          icon={XCircle}
          badgeText="Missed"
        />
        <StatCard
          title="Avg Daily Rate"
          value={`${report.averageDailyCompletion}%`}
          subtitle="Mean daily completion"
          icon={TrendingUp}
          progressValue={report.averageDailyCompletion}
        />
      </section>

      {/* Best & Lowest Day Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="dm-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Best-Performing Day
              </p>
              <p className="text-lg font-bold font-display mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {report.bestDay ? `${report.bestDay.fullDay} (${report.bestDay.shortDate})` : 'No data yet'}
              </p>
            </div>
          </div>
          {report.bestDay && (
            <span
              className="px-3.5 py-1.5 rounded-full text-sm font-bold"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
            >
              {report.bestDay.percentage}%
            </span>
          )}
        </div>

        <div className="dm-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--bg-secondary-card)', color: 'var(--text-primary)' }}
            >
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Lowest-Performing Day
              </p>
              <p className="text-lg font-bold font-display mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {report.lowestDay
                  ? `${report.lowestDay.fullDay} (${report.lowestDay.shortDate})`
                  : 'No data yet'}
              </p>
            </div>
          </div>
          {report.lowestDay && (
            <span
              className="px-3.5 py-1.5 rounded-full text-sm font-bold"
              style={{ backgroundColor: 'var(--bg-secondary-card)', color: 'var(--text-primary)' }}
            >
              {report.lowestDay.percentage}%
            </span>
          )}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 dm-card p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Seven-Day Completion Chart
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Daily completion percentages from Monday to Sunday.
            </p>
          </div>
          <WeeklyChart data={report.days} height={270} />
        </div>

        <div className="lg:col-span-5 dm-card p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Routine-Wise Consistency
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Completion rate per routine during this week.
            </p>
          </div>

          {report.routineConsistency.length === 0 ? (
            <p className="text-sm py-12 text-center" style={{ color: 'var(--text-secondary)' }}>
              No scheduled routines recorded for this week yet.
            </p>
          ) : (
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.routineConsistency}
                  layout="vertical"
                  margin={{ top: 5, right: 16, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="rgba(203, 203, 203, 0.55)"
                  />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#868686', fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortTitle"
                    width={125}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#4A4A4A', fontSize: 11, fontWeight: 500 }}
                  />
                  <Tooltip content={<RoutineConsistencyTooltip />} />
                  <Bar
                    dataKey="consistencyPct"
                    fill="#6D8196"
                    radius={[0, 10, 10, 0]}
                    maxBarSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Weekly Performance Summary */}
      <section className="dm-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
            Weekly Performance Summary
          </h3>
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
            }}
          >
            {report.weeklyCompletionPct >= 80
              ? 'Strong Consistency'
              : report.weeklyCompletionPct >= 55
                ? 'Steady Progress'
                : 'Room to Regroup'}
          </span>
        </div>

        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {report.totalScheduled === 0
            ? 'No completed or elapsed routines exist for this selected week window.'
            : `Across ${report.totalScheduled} scheduled routine occurrences this week, you completed ${report.totalCompleted} (${report.weeklyCompletionPct}%) and missed ${report.totalMissed}. ${
                report.routineConsistency[0]
                  ? `Your strongest habit was "${report.routineConsistency[0].title}" at ${report.routineConsistency[0].consistencyPct}% consistency.`
                  : ''
              }`}
        </p>

        {report.routineConsistency.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {report.routineConsistency.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border p-3.5 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface-tinted)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </span>
                  <span
                    className="text-xs font-bold shrink-0"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {item.consistencyPct}%
                  </span>
                </div>
                <ProgressBar value={item.consistencyPct} height="h-2" />
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {item.completedCount} done • {item.missedCount} missed
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
