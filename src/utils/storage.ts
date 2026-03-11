import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, FocusSession, DailyStats } from '../types';

const KEYS = {
  TASKS: '@focusflow:tasks',
  SESSIONS: '@focusflow:sessions',
  STATS: '@focusflow:stats',
};

async function getItem<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // silently fail
  }
}

export const loadTasks = (): Promise<Task[]> => getItem(KEYS.TASKS, []);
export const saveTasks = (tasks: Task[]): Promise<void> => setItem(KEYS.TASKS, tasks);

export const loadSessions = (): Promise<FocusSession[]> => getItem(KEYS.SESSIONS, []);
export const saveSessions = (sessions: FocusSession[]): Promise<void> =>
  setItem(KEYS.SESSIONS, sessions);

export const loadStats = (): Promise<DailyStats[]> => getItem(KEYS.STATS, []);
export const saveStats = (stats: DailyStats[]): Promise<void> => setItem(KEYS.STATS, stats);

export const clearAll = (): Promise<void[]> =>
  Promise.all(Object.values(KEYS).map(k => AsyncStorage.removeItem(k)));
