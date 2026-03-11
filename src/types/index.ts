export type Priority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  duration: number; // in seconds
  startTime: string;
  endTime?: string;
  completed: boolean;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  tasksCompleted: number;
  focusMinutes: number;
  sessionsCompleted: number;
}

export type TimerPhase = 'work' | 'break' | 'idle';

export interface TimerState {
  phase: TimerPhase;
  secondsLeft: number;
  isRunning: boolean;
  currentTaskId?: string;
  sessionId?: string;
}

export type RootTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Focus: { taskId?: string } | undefined;
  Analytics: undefined;
};
