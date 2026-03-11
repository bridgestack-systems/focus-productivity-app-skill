import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Task, FocusSession, DailyStats, TimerState, Priority } from '../types';
import {
  loadTasks,
  saveTasks,
  loadSessions,
  saveSessions,
  loadStats,
  saveStats,
} from '../utils/storage';
import { generateId, getTodayKey, getSampleTasks, getSampleStats } from '../utils/helpers';

const WORK_DURATION = 25 * 60; // 25 minutes
const BREAK_DURATION = 5 * 60; // 5 minutes

interface AppContextType {
  // Tasks
  tasks: Task[];
  addTask: (title: string, priority: Priority, description?: string) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;

  // Focus Sessions
  sessions: FocusSession[];
  timer: TimerState;
  startTimer: (taskId?: string) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  skipPhase: () => void;

  // Stats
  stats: DailyStats[];
  todayStats: DailyStats;

  // Loading
  isLoading: boolean;
}

const defaultTimer: TimerState = {
  phase: 'idle',
  secondsLeft: WORK_DURATION,
  isRunning: false,
};

const defaultTodayStats: DailyStats = {
  date: getTodayKey(),
  tasksCompleted: 0,
  focusMinutes: 0,
  sessionsCompleted: 0,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [stats, setStats] = useState<DailyStats[]>([]);
  const [timer, setTimer] = useState<TimerState>(defaultTimer);
  const [isLoading, setIsLoading] = useState(true);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerStateRef = useRef<TimerState>(defaultTimer);

  // Keep ref in sync with state
  useEffect(() => {
    timerStateRef.current = timer;
  }, [timer]);

  // Load persisted data on mount
  useEffect(() => {
    async function loadData() {
      const [savedTasks, savedSessions, savedStats] = await Promise.all([
        loadTasks(),
        loadSessions(),
        loadStats(),
      ]);

      const tasksToUse = savedTasks.length > 0 ? savedTasks : getSampleTasks();
      const statsToUse = savedStats.length > 0 ? savedStats : getSampleStats();

      setTasks(tasksToUse);
      setSessions(savedSessions);
      setStats(statsToUse);

      if (savedTasks.length === 0) {
        await saveTasks(tasksToUse);
      }
      if (savedStats.length === 0) {
        await saveStats(statsToUse);
      }

      setIsLoading(false);
    }
    loadData();
  }, []);

  // Timer tick logic
  const tick = useCallback(() => {
    const current = timerStateRef.current;
    if (!current.isRunning) return;

    if (current.secondsLeft <= 1) {
      // Phase complete
      if (current.phase === 'work') {
        // Complete the work session
        if (current.sessionId) {
          setSessions(prev => {
            const updated = prev.map(s =>
              s.id === current.sessionId
                ? { ...s, completed: true, endTime: new Date().toISOString() }
                : s
            );
            saveSessions(updated);
            return updated;
          });

          // Update today's stats
          setStats(prev => {
            const todayKey = getTodayKey();
            const existing = prev.find(s => s.date === todayKey);
            let updated: DailyStats[];
            if (existing) {
              updated = prev.map(s =>
                s.date === todayKey
                  ? {
                      ...s,
                      focusMinutes: s.focusMinutes + 25,
                      sessionsCompleted: s.sessionsCompleted + 1,
                    }
                  : s
              );
            } else {
              updated = [
                ...prev,
                {
                  date: todayKey,
                  tasksCompleted: 0,
                  focusMinutes: 25,
                  sessionsCompleted: 1,
                },
              ];
            }
            saveStats(updated);
            return updated;
          });
        }

        // Transition to break
        const newState: TimerState = {
          phase: 'break',
          secondsLeft: BREAK_DURATION,
          isRunning: true,
          currentTaskId: current.currentTaskId,
        };
        timerStateRef.current = newState;
        setTimer(newState);
      } else if (current.phase === 'break') {
        // Break complete, go idle
        const newState: TimerState = {
          phase: 'idle',
          secondsLeft: WORK_DURATION,
          isRunning: false,
        };
        timerStateRef.current = newState;
        setTimer(newState);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    } else {
      setTimer(prev => ({ ...prev, secondsLeft: prev.secondsLeft - 1 }));
    }
  }, []);

  // Manage interval based on isRunning
  useEffect(() => {
    if (timer.isRunning) {
      timerRef.current = setInterval(tick, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timer.isRunning, tick]);

  // Handle app going to background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'background' && timerStateRef.current.isRunning) {
        // Pause when backgrounded to save battery
        setTimer(prev => ({ ...prev, isRunning: false }));
      }
    });
    return () => sub.remove();
  }, []);

  // Task actions
  const addTask = useCallback(
    async (title: string, priority: Priority, description?: string) => {
      const newTask: Task = {
        id: generateId(),
        title,
        priority,
        description,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      const updated = [newTask, ...tasks];
      setTasks(updated);
      await saveTasks(updated);
    },
    [tasks]
  );

  const updateTask = useCallback(
    async (id: string, updates: Partial<Task>) => {
      const updated = tasks.map(t => (t.id === id ? { ...t, ...updates } : t));
      setTasks(updated);
      await saveTasks(updated);
    },
    [tasks]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const updated = tasks.filter(t => t.id !== id);
      setTasks(updated);
      await saveTasks(updated);
    },
    [tasks]
  );

  const toggleTaskComplete = useCallback(
    async (id: string) => {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      const wasCompleted = task.completed;
      const updated = tasks.map(t =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t
      );
      setTasks(updated);
      await saveTasks(updated);

      // Update today stats
      setStats(prev => {
        const todayKey = getTodayKey();
        const existing = prev.find(s => s.date === todayKey);
        const delta = wasCompleted ? -1 : 1;
        let updatedStats: DailyStats[];
        if (existing) {
          updatedStats = prev.map(s =>
            s.date === todayKey
              ? { ...s, tasksCompleted: Math.max(0, s.tasksCompleted + delta) }
              : s
          );
        } else {
          updatedStats = [
            ...prev,
            {
              date: todayKey,
              tasksCompleted: delta > 0 ? 1 : 0,
              focusMinutes: 0,
              sessionsCompleted: 0,
            },
          ];
        }
        saveStats(updatedStats);
        return updatedStats;
      });
    },
    [tasks]
  );

  // Timer actions
  const startTimer = useCallback(
    async (taskId?: string) => {
      const newSession: FocusSession = {
        id: generateId(),
        taskId,
        duration: WORK_DURATION,
        startTime: new Date().toISOString(),
        completed: false,
      };
      const updatedSessions = [...sessions, newSession];
      setSessions(updatedSessions);
      await saveSessions(updatedSessions);

      setTimer({
        phase: 'work',
        secondsLeft: WORK_DURATION,
        isRunning: true,
        currentTaskId: taskId,
        sessionId: newSession.id,
      });
    },
    [sessions]
  );

  const pauseTimer = useCallback(() => {
    setTimer(prev => ({ ...prev, isRunning: !prev.isRunning }));
  }, []);

  const resetTimer = useCallback(() => {
    setTimer({
      phase: 'idle',
      secondsLeft: WORK_DURATION,
      isRunning: false,
    });
  }, []);

  const skipPhase = useCallback(() => {
    setTimer(prev => {
      if (prev.phase === 'work') {
        return {
          ...prev,
          phase: 'break',
          secondsLeft: BREAK_DURATION,
          isRunning: true,
        };
      } else {
        return {
          phase: 'idle',
          secondsLeft: WORK_DURATION,
          isRunning: false,
        };
      }
    });
  }, []);

  const todayStats: DailyStats =
    stats.find(s => s.date === getTodayKey()) ?? defaultTodayStats;

  return (
    <AppContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        sessions,
        timer,
        startTimer,
        pauseTimer,
        resetTimer,
        skipPhase,
        stats,
        todayStats,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
