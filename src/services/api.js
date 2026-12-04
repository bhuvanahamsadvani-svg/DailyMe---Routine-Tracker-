import {
  INITIAL_GOALS,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_ROUTINES,
  INITIAL_SETTINGS,
  buildInitialRecords,
} from '../data/mockData';

/**
 * Express + MongoDB REST API base URL.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Auth is connected to MongoDB/Express now (Phase 7).
// Routines and Journal will switch from local demo to MongoDB in Phases 8 & 9.
export const USE_LOCAL_DEMO = true;

const AUTH_KEYS = {
  TOKEN: 'dailyme_auth_token',
  USER: 'dailyme_auth_user',
};

const STORAGE_KEYS = {
  ROUTINES: 'dailyme_routines_v1',
  RECORDS: 'dailyme_records_v1',
  GOALS: 'dailyme_goals_v1',
  JOURNAL: 'dailyme_journal_v1',
  SETTINGS: 'dailyme_settings_v1',
};

export const authStorage = {
  getToken: () => localStorage.getItem(AUTH_KEYS.TOKEN),
  setToken: (token) => localStorage.setItem(AUTH_KEYS.TOKEN, token),
  getUser: () => {
    try {
      const raw = localStorage.getItem(AUTH_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setUser: (user) => localStorage.setItem(AUTH_KEYS.USER, JSON.stringify(user)),
  clear: () => {
    localStorage.removeItem(AUTH_KEYS.TOKEN);
    localStorage.removeItem(AUTH_KEYS.USER);
  },
};

function readStorage(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = typeof fallbackFactory === 'function' ? fallbackFactory() : fallbackFactory;
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`DailyMe storage read error for ${key}:`, err);
    return typeof fallbackFactory === 'function' ? fallbackFactory() : fallbackFactory;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`DailyMe storage write error for ${key}:`, err);
  }
}

/**
 * Shared HTTP client that automatically attaches the Bearer JWT from localStorage.
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = authStorage.getToken();

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || response.statusText || 'API request failed');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const storageAdapter = {
  getRoutines: () => readStorage(STORAGE_KEYS.ROUTINES, () => INITIAL_ROUTINES),
  saveRoutines: (routines) => writeStorage(STORAGE_KEYS.ROUTINES, routines),

  getRecords: () => readStorage(STORAGE_KEYS.RECORDS, () => buildInitialRecords()),
  saveRecords: (records) => writeStorage(STORAGE_KEYS.RECORDS, records),

  getGoals: () => readStorage(STORAGE_KEYS.GOALS, () => INITIAL_GOALS),
  saveGoals: (goals) => writeStorage(STORAGE_KEYS.GOALS, goals),

  getJournal: () => readStorage(STORAGE_KEYS.JOURNAL, () => INITIAL_JOURNAL_ENTRIES),
  saveJournal: (entries) => writeStorage(STORAGE_KEYS.JOURNAL, entries),

  getSettings: () => readStorage(STORAGE_KEYS.SETTINGS, () => INITIAL_SETTINGS),
  saveSettings: (settings) => writeStorage(STORAGE_KEYS.SETTINGS, settings),

  resetAllDemoData: () => {
    const freshRoutines = [...INITIAL_ROUTINES];
    const freshRecords = buildInitialRecords();
    const freshGoals = [...INITIAL_GOALS];
    const freshJournal = [...INITIAL_JOURNAL_ENTRIES];
    const freshSettings = { ...INITIAL_SETTINGS };

    writeStorage(STORAGE_KEYS.ROUTINES, freshRoutines);
    writeStorage(STORAGE_KEYS.RECORDS, freshRecords);
    writeStorage(STORAGE_KEYS.GOALS, freshGoals);
    writeStorage(STORAGE_KEYS.JOURNAL, freshJournal);
    writeStorage(STORAGE_KEYS.SETTINGS, freshSettings);

    return {
      routines: freshRoutines,
      records: freshRecords,
      goals: freshGoals,
      journal: freshJournal,
      settings: freshSettings,
    };
  },
};

export const dailyMeApi = {
  auth: {
    signup: (payload) =>
      apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (payload) =>
      apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    me: () => apiRequest('/auth/me'),
  },
  routines: {
    list: () => apiRequest('/routines'),
    create: (payload) =>
      apiRequest('/routines', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) =>
      apiRequest(`/routines/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) =>
      apiRequest(`/routines/${id}`, { method: 'DELETE' }),
  },
  records: {
    list: () => (USE_LOCAL_DEMO ? Promise.resolve(storageAdapter.getRecords()) : apiRequest('/records')),
    upsertStatus: (dateKey, routineId, status) =>
      USE_LOCAL_DEMO
        ? Promise.resolve({ dateKey, routineId, status })
        : apiRequest('/records', {
            method: 'PUT',
            body: JSON.stringify({ date: dateKey, routineId, status }),
          }),
  },
  reports: {
    weekly: (weekStart) =>
      USE_LOCAL_DEMO ? Promise.resolve(null) : apiRequest(`/reports/weekly?start=${weekStart}`),
    monthly: (year, month) =>
      USE_LOCAL_DEMO
        ? Promise.resolve(null)
        : apiRequest(`/reports/monthly?year=${year}&month=${month}`),
  },
  goals: {
    list: () => (USE_LOCAL_DEMO ? Promise.resolve(storageAdapter.getGoals()) : apiRequest('/goals')),
    create: (payload) =>
      USE_LOCAL_DEMO
        ? Promise.resolve(payload)
        : apiRequest('/goals', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) =>
      USE_LOCAL_DEMO
        ? Promise.resolve({ id, ...payload })
        : apiRequest(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) =>
      USE_LOCAL_DEMO
        ? Promise.resolve({ deleted: id })
        : apiRequest(`/goals/${id}`, { method: 'DELETE' }),
  },
  journal: {
    list: () => apiRequest('/journal'),
    create: (payload) =>
      apiRequest('/journal', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) =>
      apiRequest(`/journal/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) =>
      apiRequest(`/journal/${id}`, { method: 'DELETE' }),
  },
  settings: {
    get: () => (USE_LOCAL_DEMO ? Promise.resolve(storageAdapter.getSettings()) : apiRequest('/settings')),
    save: (payload) =>
      USE_LOCAL_DEMO
        ? Promise.resolve(payload)
        : apiRequest('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  },
};
