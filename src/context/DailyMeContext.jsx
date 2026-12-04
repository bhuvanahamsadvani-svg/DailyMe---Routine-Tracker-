import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatDateKey } from '../data/mockData';
import { dailyMeApi, storageAdapter } from '../services/api';
import {
  calculateCurrentStreak,
  getDayRoutineDetails,
  normalizePastRecords,
} from '../services/routineService';
import { useAuth } from './AuthContext';

const DailyMeContext = createContext(null);

function buildRecordsMapFromRoutines(routinesList) {
  const map = {};
  routinesList.forEach((routine) => {
    const recObj = routine.records || {};
    Object.entries(recObj).forEach(([dateKey, status]) => {
      if (!map[dateKey]) map[dateKey] = {};
      map[dateKey][routine.id] = status;
    });
  });
  return map;
}

export function DailyMeProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [todayDate] = useState(() => new Date());
  const todayKey = useMemo(() => formatDateKey(todayDate), [todayDate]);
  const [routines, setRoutines] = useState([]);
  const [records, setRecords] = useState({});
  const [routinesLoading, setRoutinesLoading] = useState(false);
  const [goals, setGoals] = useState(() => storageAdapter.getGoals());
  const [journalEntries, setJournalEntries] = useState([]);
  const [settings, setSettings] = useState(() => storageAdapter.getSettings());
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);

  // Sync theme attribute on document root
  useEffect(() => {
    const mode = settings?.theme?.surfaceMode || 'ivory';
    document.documentElement.setAttribute('data-theme', mode);
  }, [settings?.theme?.surfaceMode]);

  // Fetch logged-in user's routines and journal entries from MongoDB whenever auth state changes
  useEffect(() => {
    if (!isAuthenticated) {
      setRoutines([]);
      setRecords({});
      setJournalEntries([]);
      return;
    }

    let isMounted = true;
    setRoutinesLoading(true);
    Promise.all([dailyMeApi.routines.list(), dailyMeApi.journal.list()])
      .then(([routineRes, journalRes]) => {
        if (!isMounted) return;
        const fetchedRoutines = routineRes?.routines || [];
        const rawMap = buildRecordsMapFromRoutines(fetchedRoutines);
        const { records: normalized } = normalizePastRecords(fetchedRoutines, rawMap, todayKey);
        setRoutines(fetchedRoutines);
        setRecords(normalized);
        setJournalEntries(journalRes?.entries || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error('Failed to load user data:', err);
      })
      .finally(() => {
        if (isMounted) setRoutinesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id, todayKey]);

  useEffect(() => {
    storageAdapter.saveGoals(goals);
  }, [goals]);

  useEffect(() => {
    storageAdapter.saveSettings(settings);
  }, [settings]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  // Routines CRUD (MongoDB-backed)
  const addRoutine = useCallback(
    async (payload) => {
      try {
        const res = await dailyMeApi.routines.create(payload);
        const created = res.routine;
        setRoutines((prev) => [...prev, created]);
        showToast(`Routine "${created.title}" created.`);
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to create routine.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const updateRoutine = useCallback(
    async (id, updates) => {
      try {
        const res = await dailyMeApi.routines.update(id, updates);
        const updated = res.routine;
        setRoutines((prev) => prev.map((r) => (r.id === id ? updated : r)));
        showToast(`Routine "${updated.title}" updated.`);
        return updated;
      } catch (err) {
        showToast(err.message || 'Failed to update routine.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const deleteRoutine = useCallback(
    async (id) => {
      const target = routines.find((r) => r.id === id);
      try {
        await dailyMeApi.routines.remove(id);
        setRoutines((prev) => prev.filter((r) => r.id !== id));
        showToast(`Routine "${target?.title || 'item'}" deleted.`, 'info');
      } catch (err) {
        showToast(err.message || 'Failed to delete routine.', 'error');
      }
    },
    [routines, showToast]
  );

  // Daily routine record update (MongoDB-backed)
  const updateRoutineStatus = useCallback(
    async (dateKey, routineId, status, silent = false) => {
      setRecords((prev) => ({
        ...prev,
        [dateKey]: {
          ...(prev[dateKey] || {}),
          [routineId]: status,
        },
      }));

      try {
        const res = await dailyMeApi.routines.update(routineId, { status, dateKey });
        if (res?.routine) {
          setRoutines((prev) => prev.map((r) => (r.id === routineId ? res.routine : r)));
        }
        if (!silent) {
          const label =
            status === 'COMPLETED' ? 'Completed' : status === 'MISSED' ? 'Missed' : 'Pending';
          showToast(`Marked as ${label}.`);
        }
      } catch (err) {
        showToast(err.message || 'Failed to update routine status.', 'error');
      }
    },
    [showToast]
  );

  // Goals CRUD
  const addGoal = useCallback(
    (payload) => {
      const newGoal = {
        ...payload,
        id: `goal-${Date.now()}`,
        completed: Number(payload.currentValue) >= Number(payload.targetValue),
        createdAt: formatDateKey(new Date()),
      };
      setGoals((prev) => [newGoal, ...prev]);
      dailyMeApi.goals.create(newGoal).catch(() => {});
      showToast(`Goal "${newGoal.title}" added.`);
      return newGoal;
    },
    [showToast]
  );

  const updateGoal = useCallback(
    (id, updates) => {
      setGoals((prev) =>
        prev.map((g) => {
          if (g.id !== id) return g;
          const merged = { ...g, ...updates };
          if (typeof updates.completed === 'undefined') {
            merged.completed = Number(merged.currentValue) >= Number(merged.targetValue);
          }
          return merged;
        })
      );
      dailyMeApi.goals.update(id, updates).catch(() => {});
      showToast('Goal progress saved.');
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (id) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      dailyMeApi.goals.remove(id).catch(() => {});
      showToast('Goal removed.', 'info');
    },
    [showToast]
  );

  // Journal CRUD (MongoDB-backed)
  const addJournalEntry = useCallback(
    async (payload) => {
      try {
        const res = await dailyMeApi.journal.create(payload);
        const created = res.entry;
        setJournalEntries((prev) =>
          [created, ...prev].sort((a, b) => b.date.localeCompare(a.date))
        );
        showToast('Journal entry saved.');
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to save journal entry.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const updateJournalEntry = useCallback(
    async (id, updates) => {
      try {
        const res = await dailyMeApi.journal.update(id, updates);
        const updated = res.entry;
        setJournalEntries((prev) =>
          prev
            .map((e) => (e.id === id ? updated : e))
            .sort((a, b) => b.date.localeCompare(a.date))
        );
        showToast('Journal entry updated.');
        return updated;
      } catch (err) {
        showToast(err.message || 'Failed to update journal entry.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback(
    async (id) => {
      try {
        await dailyMeApi.journal.remove(id);
        setJournalEntries((prev) => prev.filter((e) => e.id !== id));
        showToast('Journal entry deleted.', 'info');
      } catch (err) {
        showToast(err.message || 'Failed to delete journal entry.', 'error');
      }
    },
    [showToast]
  );

  // Settings
  const updateSettings = useCallback(
    (updater) => {
      setSettings((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        dailyMeApi.settings.save(next).catch(() => {});
        return next;
      });
      showToast('Preferences updated.');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = storageAdapter.resetAllDemoData();
    setRoutines(fresh.routines);
    setRecords(fresh.records);
    setGoals(fresh.goals);
    setJournalEntries(fresh.journal);
    setSettings(fresh.settings);
    showToast('Demo data restored to defaults.', 'info');
  }, [showToast]);

  const todaySummary = useMemo(
    () => getDayRoutineDetails(routines, records, todayDate),
    [routines, records, todayDate]
  );

  const currentStreak = useMemo(
    () =>
      calculateCurrentStreak(
        routines,
        records,
        settings?.profile?.dailyTargetPercent || 70
      ),
    [routines, records, settings?.profile?.dailyTargetPercent]
  );

  const value = {
    todayDate,
    todayKey,
    routines,
    routinesLoading,
    records,
    goals,
    journalEntries,
    settings,
    searchQuery,
    setSearchQuery,
    toasts,
    showToast,
    dismissToast,
    todaySummary,
    currentStreak,
    addRoutine,
    updateRoutine,
    deleteRoutine,
    updateRoutineStatus,
    addGoal,
    updateGoal,
    deleteGoal,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    updateSettings,
    resetDemoData,
  };

  return <DailyMeContext.Provider value={value}>{children}</DailyMeContext.Provider>;
}

export function useDailyMe() {
  const ctx = useContext(DailyMeContext);
  if (!ctx) {
    throw new Error('useDailyMe must be used inside DailyMeProvider');
  }
  return ctx;
}
