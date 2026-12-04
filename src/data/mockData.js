export const CATEGORIES = [
  'Health',
  'Fitness',
  'Learning',
  'Career',
  'Personal',
  'Mental Wellness',
];

export const WEEKDAYS = [
  { key: 'MON', label: 'Mon', full: 'Monday', jsDay: 1 },
  { key: 'TUE', label: 'Tue', full: 'Tuesday', jsDay: 2 },
  { key: 'WED', label: 'Wed', full: 'Wednesday', jsDay: 3 },
  { key: 'THU', label: 'Thu', full: 'Thursday', jsDay: 4 },
  { key: 'FRI', label: 'Fri', full: 'Friday', jsDay: 5 },
  { key: 'SAT', label: 'Sat', full: 'Saturday', jsDay: 6 },
  { key: 'SUN', label: 'Sun', full: 'Sunday', jsDay: 0 },
];

export const ROUTINE_STATUSES = {
  COMPLETED: 'COMPLETED',
  PENDING: 'PENDING',
  MISSED: 'MISSED',
};

export const MOTIVATIONAL_QUOTES = [
  {
    quote: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    author: 'Will Durant',
  },
  {
    quote: 'Small daily improvements over time lead to stunning long-term results.',
    author: 'Robin Sharma',
  },
  {
    quote: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
  },
  {
    quote: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
  },
  {
    quote: 'Your future is found in your daily routine. Build with intention.',
    author: 'DailyMe Reflection',
  },
];

export function formatDateKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function getWeekdayKey(date) {
  const d = new Date(date);
  const jsDay = d.getDay();
  const found = WEEKDAYS.find((w) => w.jsDay === jsDay);
  return found ? found.key : 'MON';
}

export const INITIAL_ROUTINES = [
  {
    id: 'rt-1',
    title: 'Morning Hydration & Electrolytes',
    description: 'Drink 500ml of warm water with lemon before coffee or breakfast.',
    category: 'Health',
    targetTime: '06:45',
    frequency: 'DAILY',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    reminderTime: '06:40',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
  {
    id: 'rt-2',
    title: 'Mindful Breathwork & Intention',
    description: '10 minutes of box breathing and setting top 3 priorities for the day.',
    category: 'Mental Wellness',
    targetTime: '07:15',
    frequency: 'DAILY',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    reminderTime: '07:10',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
  {
    id: 'rt-3',
    title: 'Strength & Mobility Training',
    description: '40-minute structured workout focusing on compound lifts and core stability.',
    category: 'Fitness',
    targetTime: '07:45',
    frequency: 'WEEKDAYS',
    weekdays: ['MON', 'WED', 'FRI', 'SAT'],
    reminderTime: '07:30',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
  {
    id: 'rt-4',
    title: 'Deep Focus Skill Block',
    description: '60 minutes of distraction-free technical reading, system design, or coding practice.',
    category: 'Career',
    targetTime: '10:00',
    frequency: 'WEEKDAYS',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    reminderTime: '09:50',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
  {
    id: 'rt-5',
    title: 'Afternoon Sunlight Walk',
    description: '20-minute screen-free walk outdoors to reset focus and posture.',
    category: 'Health',
    targetTime: '16:30',
    frequency: 'DAILY',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    reminderTime: '16:25',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
  {
    id: 'rt-6',
    title: 'Read 20 Pages Non-Fiction',
    description: 'Read thoughtfully and highlight key takeaways for weekly synthesis.',
    category: 'Learning',
    targetTime: '20:30',
    frequency: 'DAILY',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    reminderTime: '20:20',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
  {
    id: 'rt-7',
    title: 'Evening Digital Sunset & Reset',
    description: 'Tidy workspace, review tomorrow schedule, and avoid screens 30 mins before sleep.',
    category: 'Personal',
    targetTime: '22:00',
    frequency: 'DAILY',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    reminderTime: '21:45',
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
];

function isRoutineScheduledOn(routine, date) {
  if (routine.frequency === 'DAILY') return true;
  const key = getWeekdayKey(date);
  return Array.isArray(routine.weekdays) && routine.weekdays.includes(key);
}

/**
 * Generates realistic historical records across the past 45 days so streaks,
 * weekly analytics, and monthly heatmap comparisons immediately reflect rich activity.
 */
export function buildInitialRecords() {
  const today = new Date();
  const records = {};

  for (let offset = 45; offset >= 0; offset--) {
    const date = addDays(today, -offset);
    const dateKey = formatDateKey(date);
    const dayRecords = {};

    INITIAL_ROUTINES.forEach((routine, idx) => {
      if (!isRoutineScheduledOn(routine, date)) return;

      if (offset === 0) {
        // Today: first 3 scheduled routines completed, rest pending for interactive demo
        dayRecords[routine.id] = idx < 3 ? ROUTINE_STATUSES.COMPLETED : ROUTINE_STATUSES.PENDING;
      } else if (offset <= 6) {
        // Recent 6 days: high consistency streak (mostly completed so current streak is strong)
        const pattern = (offset * 7 + idx) % 11;
        dayRecords[routine.id] =
          offset <= 4
            ? idx === 6 && offset === 3
              ? ROUTINE_STATUSES.MISSED
              : ROUTINE_STATUSES.COMPLETED
            : pattern === 0
              ? ROUTINE_STATUSES.MISSED
              : ROUTINE_STATUSES.COMPLETED;
      } else {
        // Older days: natural variation between 65% and 100%
        const hash = (offset * 13 + idx * 5 + date.getDate()) % 10;
        const missedThreshold = offset > 25 ? 3 : 2;
        dayRecords[routine.id] =
          hash < missedThreshold ? ROUTINE_STATUSES.MISSED : ROUTINE_STATUSES.COMPLETED;
      }
    });

    records[dateKey] = dayRecords;
  }

  return records;
}

export const INITIAL_GOALS = [
  {
    id: 'goal-1',
    title: 'Complete 30-Day Consistency Sprint',
    description: 'Maintain at least 80% daily routine completion for 30 consecutive days.',
    category: 'Personal',
    targetValue: 30,
    currentValue: 19,
    unit: 'days',
    deadline: formatDateKey(addDays(new Date(), 18)),
    completed: false,
    createdAt: formatDateKey(addDays(new Date(), -20)),
  },
  {
    id: 'goal-2',
    title: 'Read 12 Self-Development Books',
    description: 'Read 20 pages every evening and write a short summary after finishing each book.',
    category: 'Learning',
    targetValue: 12,
    currentValue: 9,
    unit: 'books',
    deadline: formatDateKey(addDays(new Date(), 36)),
    completed: false,
    createdAt: formatDateKey(addDays(new Date(), -60)),
  },
  {
    id: 'goal-3',
    title: 'Run 100 km This Quarter',
    description: 'Combine morning endurance runs and weekend outdoor cardio sessions.',
    category: 'Fitness',
    targetValue: 100,
    currentValue: 74,
    unit: 'km',
    deadline: formatDateKey(addDays(new Date(), 24)),
    completed: false,
    createdAt: formatDateKey(addDays(new Date(), -40)),
  },
  {
    id: 'goal-4',
    title: 'Build Full-Stack Portfolio Project',
    description: 'Ship DailyMe with clean architecture, analytics, and Spring Boot API integration.',
    category: 'Career',
    targetValue: 10,
    currentValue: 10,
    unit: 'milestones',
    deadline: formatDateKey(addDays(new Date(), 5)),
    completed: true,
    createdAt: formatDateKey(addDays(new Date(), -30)),
  },
  {
    id: 'goal-5',
    title: 'Practice 60 Mindful Sessions',
    description: 'Dedicate 10 minutes each morning to calm breathwork and mental clarity.',
    category: 'Mental Wellness',
    targetValue: 60,
    currentValue: 42,
    unit: 'sessions',
    deadline: formatDateKey(addDays(new Date(), 28)),
    completed: false,
    createdAt: formatDateKey(addDays(new Date(), -45)),
  },
];

export const INITIAL_JOURNAL_ENTRIES = [
  {
    id: 'jn-1',
    date: formatDateKey(new Date()),
    title: 'Grounded Start & Clear Priorities',
    mood: 'Focused',
    content:
      'Starting the morning with hydration and 10 minutes of breathwork made a noticeable difference in my attention span. Completed my strength training early and kept deep work distraction-free.',
    gratitude: 'Quiet morning hours and steady energy throughout the afternoon.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'jn-2',
    date: formatDateKey(addDays(new Date(), -1)),
    title: 'Momentum Through Small Wins',
    mood: 'Calm',
    content:
      'Even though the afternoon felt busy, stepping out for the 20-minute sunlight walk helped me reset. Finished 22 pages of reading before winding down without screens.',
    gratitude: 'Great conversation with a mentor about long-term career craft.',
    updatedAt: addDays(new Date(), -1).toISOString(),
  },
  {
    id: 'jn-3',
    date: formatDateKey(addDays(new Date(), -3)),
    title: 'Balancing Intensity & Recovery',
    mood: 'Reflective',
    content:
      'Missed the late-night workspace reset because I worked slightly later than planned. Reminded myself that sustainable consistency matters more than perfection.',
    gratitude: 'Supportive friends and clear progress on my quarterly goals.',
    updatedAt: addDays(new Date(), -3).toISOString(),
  },
  {
    id: 'jn-4',
    date: formatDateKey(addDays(new Date(), -6)),
    title: 'Weekly Review Insights',
    mood: 'Energized',
    content:
      'Looking back at my weekly report, mornings are my highest-leverage window. Grouping creative and learning habits before noon dramatically raises completion rates.',
    gratitude: 'Feeling healthy and having a structured system to rely on.',
    updatedAt: addDays(new Date(), -6).toISOString(),
  },
];

export const INITIAL_SETTINGS = {
  profile: {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@dailyme.app',
    role: 'Product Designer & Lifelong Learner',
    bio: 'Building sustainable morning habits, deep focus blocks, and mindful evenings.',
    dailyTargetPercent: 80,
  },
  theme: {
    surfaceMode: 'ivory', // 'ivory' | 'neutral'
    compactCards: false,
    showMotivationalBanner: true,
  },
  notifications: {
    dailyDigest: true,
    streakMilestones: true,
    missedRoutineSummary: true,
    weeklyReportReady: true,
  },
  reminders: {
    enabled: true,
    leadMinutes: 10,
    quietHoursStart: '22:30',
    quietHoursEnd: '06:00',
    soundEnabled: false,
  },
};
