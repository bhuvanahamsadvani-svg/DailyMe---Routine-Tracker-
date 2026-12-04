import {
  ROUTINE_STATUSES,
  WEEKDAYS,
  addDays,
  formatDateKey,
  getWeekdayKey,
} from '../data/mockData';

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isRoutineScheduledForDate(routine, dateOrKey) {
  const dateObj = typeof dateOrKey === 'string' ? parseDateKey(dateOrKey) : new Date(dateOrKey);
  const dateKey = formatDateKey(dateObj);

  // Do not retroactively treat newly created routines as scheduled before creation
  if (routine.createdAt && dateKey < routine.createdAt) {
    return false;
  }

  if (routine.frequency === 'DAILY') {
    return true;
  }

  const weekdayKey = getWeekdayKey(dateObj);
  return Array.isArray(routine.weekdays) && routine.weekdays.includes(weekdayKey);
}

/**
 * Resolves the effective status of a scheduled routine on a given day.
 * - Unfinished (Pending or missing) routines on past dates (< today) are automatically treated as MISSED.
 * - Today's unfinished routines remain PENDING until the user updates them or the day ends.
 */
export function getEffectiveStatus(routineId, dateKey, records, todayKey = formatDateKey(new Date())) {
  const storedStatus = records?.[dateKey]?.[routineId];

  if (storedStatus === ROUTINE_STATUSES.COMPLETED) {
    return ROUTINE_STATUSES.COMPLETED;
  }
  if (storedStatus === ROUTINE_STATUSES.MISSED) {
    return ROUTINE_STATUSES.MISSED;
  }
  if (dateKey < todayKey) {
    return ROUTINE_STATUSES.MISSED;
  }
  return ROUTINE_STATUSES.PENDING;
}

/**
 * Normalizes past pending/missing records in storage so end-of-day missed transitions persist cleanly.
 */
export function normalizePastRecords(routines, records, todayKey = formatDateKey(new Date())) {
  let changed = false;
  const nextRecords = { ...records };

  Object.keys(nextRecords).forEach((dateKey) => {
    if (dateKey >= todayKey) return;
    const dayObj = { ...(nextRecords[dateKey] || {}) };
    let dayChanged = false;

    routines.forEach((routine) => {
      if (!isRoutineScheduledForDate(routine, dateKey)) return;
      if (!dayObj[routine.id] || dayObj[routine.id] === ROUTINE_STATUSES.PENDING) {
        dayObj[routine.id] = ROUTINE_STATUSES.MISSED;
        dayChanged = true;
        changed = true;
      }
    });

    if (dayChanged) {
      nextRecords[dateKey] = dayObj;
    }
  });

  return { records: nextRecords, changed };
}

export function getDayRoutineDetails(routines, records, dateOrKey) {
  const dateKey = typeof dateOrKey === 'string' ? dateOrKey : formatDateKey(dateOrKey);
  const todayKey = formatDateKey(new Date());
  const isFuture = dateKey > todayKey;

  const scheduledRoutines = routines
    .filter((r) => {
      const hasExplicitRecord = Boolean(records?.[dateKey]?.[r.id]);
      return hasExplicitRecord || isRoutineScheduledForDate(r, dateKey);
    })
    .sort((a, b) => (a.targetTime || '00:00').localeCompare(b.targetTime || '00:00'));

  const items = scheduledRoutines.map((routine) => ({
    ...routine,
    status: getEffectiveStatus(routine.id, dateKey, records, todayKey),
  }));

  const total = items.length;
  const completed = items.filter((i) => i.status === ROUTINE_STATUSES.COMPLETED).length;
  const pending = items.filter((i) => i.status === ROUTINE_STATUSES.PENDING).length;
  const missed = items.filter((i) => i.status === ROUTINE_STATUSES.MISSED).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    dateKey,
    isFuture,
    isToday: dateKey === todayKey,
    items,
    total,
    completed,
    pending,
    missed,
    percentage,
  };
}

/**
 * Calculates consecutive successful days (>= 70% or configured target completion).
 * If today has not yet reached threshold, streak counts seamlessly up through yesterday
 * so active days do not prematurely show a 0 streak.
 */
export function calculateCurrentStreak(routines, records, thresholdPct = 70) {
  const today = new Date();
  let streak = 0;

  const todaySummary = getDayRoutineDetails(routines, records, today);
  const startOffset =
    todaySummary.total > 0 && todaySummary.percentage >= thresholdPct ? 0 : 1;

  for (let offset = startOffset; offset < 180; offset++) {
    const d = addDays(today, -offset);
    const summary = getDayRoutineDetails(routines, records, d);
    if (summary.total === 0) continue;
    if (summary.percentage >= thresholdPct) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

export function getMondayOfWeek(referenceDate, weekOffset = 0) {
  const d = new Date(referenceDate);
  const day = d.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday + weekOffset * 7);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function computeWeeklyReport(routines, records, weekOffset = 0) {
  const todayKey = formatDateKey(new Date());
  const monday = getMondayOfWeek(new Date(), weekOffset);
  const sunday = addDays(monday, 6);

  const days = WEEKDAYS.map((wd, idx) => {
    const dateObj = addDays(monday, idx);
    const summary = getDayRoutineDetails(routines, records, dateObj);
    return {
      dayKey: wd.key,
      dayLabel: wd.label,
      fullDay: wd.full,
      shortDate: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      ...summary,
    };
  });

  const elapsedDays = days.filter((d) => d.dateKey <= todayKey && d.total > 0);
  const totalScheduled = elapsedDays.reduce((acc, d) => acc + d.total, 0);
  const totalCompleted = elapsedDays.reduce((acc, d) => acc + d.completed, 0);
  const totalMissed = elapsedDays.reduce((acc, d) => acc + d.missed, 0);
  const totalPending = elapsedDays.reduce((acc, d) => acc + d.pending, 0);

  const weeklyCompletionPct =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  const averageDailyCompletion =
    elapsedDays.length > 0
      ? Math.round(elapsedDays.reduce((acc, d) => acc + d.percentage, 0) / elapsedDays.length)
      : 0;

  let bestDay = null;
  let lowestDay = null;
  if (elapsedDays.length > 0) {
    bestDay = elapsedDays.reduce((best, curr) =>
      curr.percentage > best.percentage ? curr : best
    );
    lowestDay = elapsedDays.reduce((low, curr) =>
      curr.percentage < low.percentage ? curr : low
    );
  }

  // Routine-wise consistency across elapsed days of this week
  const routineConsistency = routines
    .map((routine) => {
      let scheduledCount = 0;
      let completedCount = 0;
      let missedCount = 0;

      elapsedDays.forEach((day) => {
        const match = day.items.find((item) => item.id === routine.id);
        if (!match) return;
        scheduledCount += 1;
        if (match.status === ROUTINE_STATUSES.COMPLETED) completedCount += 1;
        if (match.status === ROUTINE_STATUSES.MISSED) missedCount += 1;
      });

      return {
        id: routine.id,
        title: routine.title,
        shortTitle:
          routine.title.length > 22 ? `${routine.title.slice(0, 20)}…` : routine.title,
        category: routine.category,
        scheduledCount,
        completedCount,
        missedCount,
        consistencyPct:
          scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0,
      };
    })
    .filter((r) => r.scheduledCount > 0)
    .sort((a, b) => b.consistencyPct - a.consistencyPct);

  const rangeLabel = `${monday.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })} – ${sunday.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`;

  return {
    weekStart: formatDateKey(monday),
    weekEnd: formatDateKey(sunday),
    rangeLabel,
    days,
    weeklyCompletionPct,
    totalCompleted,
    totalMissed,
    totalPending,
    totalScheduled,
    averageDailyCompletion,
    bestDay,
    lowestDay,
    routineConsistency,
  };
}

export function computeMonthlyReport(routines, records, year, monthIndex, thresholdPct = 70) {
  const todayKey = formatDateKey(new Date());
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6 offset
  const leadingEmptySlots = (firstDayOfMonth.getDay() + 6) % 7;

  const calendarDays = [];
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dateObj = new Date(year, monthIndex, dayNum);
    const summary = getDayRoutineDetails(routines, records, dateObj);
    calendarDays.push({
      dayNum,
      dayLabel: String(dayNum),
      ...summary,
    });
  }

  const elapsedDays = calendarDays.filter((d) => d.dateKey <= todayKey && d.total > 0);
  const totalScheduled = elapsedDays.reduce((acc, d) => acc + d.total, 0);
  const totalCompleted = elapsedDays.reduce((acc, d) => acc + d.completed, 0);
  const totalMissed = elapsedDays.reduce((acc, d) => acc + d.missed, 0);

  const monthlyCompletionPct =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  // Longest streak within the selected month
  let longestStreak = 0;
  let runningStreak = 0;
  elapsedDays.forEach((d) => {
    if (d.percentage >= thresholdPct) {
      runningStreak += 1;
      if (runningStreak > longestStreak) longestStreak = runningStreak;
    } else {
      runningStreak = 0;
    }
  });

  // Most consistent routine in the month
  const routineStats = routines
    .map((routine) => {
      let scheduledCount = 0;
      let completedCount = 0;
      elapsedDays.forEach((d) => {
        const match = d.items.find((i) => i.id === routine.id);
        if (!match) return;
        scheduledCount += 1;
        if (match.status === ROUTINE_STATUSES.COMPLETED) completedCount += 1;
      });
      return {
        id: routine.id,
        title: routine.title,
        category: routine.category,
        scheduledCount,
        completedCount,
        consistencyPct:
          scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0,
      };
    })
    .filter((r) => r.scheduledCount > 0)
    .sort((a, b) => b.consistencyPct - a.consistencyPct || b.completedCount - a.completedCount);

  const mostConsistentRoutine = routineStats[0] || null;

  // Previous month comparison
  const prevMonthDate = new Date(year, monthIndex - 1, 1);
  const prevDaysCount = new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth() + 1, 0).getDate();
  let prevScheduled = 0;
  let prevCompleted = 0;
  for (let d = 1; d <= prevDaysCount; d++) {
    const dt = new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), d);
    const dk = formatDateKey(dt);
    if (dk > todayKey) continue;
    const s = getDayRoutineDetails(routines, records, dt);
    prevScheduled += s.total;
    prevCompleted += s.completed;
  }
  const prevMonthPct =
    prevScheduled > 0 ? Math.round((prevCompleted / prevScheduled) * 100) : 0;
  const comparisonDelta = monthlyCompletionPct - prevMonthPct;

  const monthLabel = firstDayOfMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const prevMonthLabel = prevMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return {
    year,
    monthIndex,
    monthLabel,
    leadingEmptySlots,
    calendarDays,
    elapsedDays,
    monthlyCompletionPct,
    totalCompleted,
    totalMissed,
    totalScheduled,
    longestStreak,
    mostConsistentRoutine,
    prevMonthPct,
    prevMonthLabel,
    comparisonDelta,
    hasPrevMonthData: prevScheduled > 0,
  };
}

export function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24 || '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}
