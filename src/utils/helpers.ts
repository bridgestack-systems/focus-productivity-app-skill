import { Task, DailyStats, Priority } from '../types';

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDate(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getPriorityColor(priority: Priority): string {
  switch (priority) {
    case 'high':
      return '#FF5252';
    case 'medium':
      return '#FFB300';
    case 'low':
      return '#69F0AE';
    default:
      return '#69F0AE';
  }
}

export function getPriorityLabel(priority: Priority): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

// Build a date string N days before today
function offsetDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export function getSampleTasks(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: generateId(),
      title: 'Design landing page mockup',
      description: 'Create wireframes and high-fidelity mockups for the new landing page',
      priority: 'high',
      completed: false,
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Review pull requests',
      description: 'Review and merge pending PRs from team members',
      priority: 'high',
      completed: false,
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Write unit tests for auth module',
      description: 'Increase code coverage to at least 80%',
      priority: 'medium',
      completed: false,
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Update project documentation',
      description: 'Document the new API endpoints and update the README',
      priority: 'medium',
      completed: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      completedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: generateId(),
      title: 'Refactor database queries',
      description: 'Optimize slow queries identified in performance audit',
      priority: 'high',
      completed: false,
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Schedule team retrospective',
      priority: 'low',
      completed: false,
      createdAt: now,
    },
    {
      id: generateId(),
      title: 'Set up CI/CD pipeline',
      description: 'Configure GitHub Actions for automated testing and deployment',
      priority: 'medium',
      completed: true,
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      completedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}

export function getSampleStats(): DailyStats[] {
  return [
    { date: offsetDate(6), tasksCompleted: 3, focusMinutes: 75, sessionsCompleted: 3 },
    { date: offsetDate(5), tasksCompleted: 5, focusMinutes: 100, sessionsCompleted: 4 },
    { date: offsetDate(4), tasksCompleted: 2, focusMinutes: 50, sessionsCompleted: 2 },
    { date: offsetDate(3), tasksCompleted: 6, focusMinutes: 150, sessionsCompleted: 6 },
    { date: offsetDate(2), tasksCompleted: 4, focusMinutes: 125, sessionsCompleted: 5 },
    { date: offsetDate(1), tasksCompleted: 3, focusMinutes: 75, sessionsCompleted: 3 },
    { date: getTodayKey(), tasksCompleted: 2, focusMinutes: 50, sessionsCompleted: 2 },
  ];
}

export function calculateStreak(stats: DailyStats[]): number {
  const sorted = [...stats]
    .filter(s => s.tasksCompleted > 0 || s.focusMinutes > 0)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) return 0;

  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  for (const stat of sorted) {
    const statDate = new Date(stat.date + 'T00:00:00');
    const diff = Math.round(
      (current.getTime() - statDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff === streak) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function getWeekDayLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}
