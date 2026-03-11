# Focus Flow

A minimalist React Native productivity app combining Pomodoro-style focus sessions with task management and daily analytics.

## Screenshots Description

**Home Screen** — Greeting with time of day, three stat cards (tasks done, focus minutes, streak), a "Start Focus Session" banner, and a scrollable list of today's top tasks. A purple floating action button opens the task creation modal.

**Tasks Screen** — Full task list with filter tabs (All / Active / Completed). Tasks are sorted by priority (High → Medium → Low). Each card shows a priority-colored stripe, completion checkbox, task title, and a play button to jump into focus mode. Swipe left to reveal Edit and Delete actions.

**Focus Timer Screen** — Large circular countdown timer (260px) with a pulsing glow ring. Shows current task context (title + priority). Three controls: Reset, Play/Pause (large button), and Skip. Completed sessions shown as colored dots at the bottom.

**Analytics Screen** — Headline stats row (streak, total minutes, all-time done), a weekly summary card, a switchable bar chart (Focus Minutes / Tasks Completed / Sessions), and a task-breakdown section with progress bars per priority level.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 55 (React Native) |
| Language | TypeScript |
| Navigation | React Navigation v7 (Bottom Tabs) |
| UI Components | React Native Paper (Material Design 3) |
| Persistence | AsyncStorage |
| State | React Context + Hooks |
| Icons | @expo/vector-icons (MaterialIcons) |

## Project Structure

```
focus-productivity-app-skill/
├── App.tsx                      # Entry point
├── src/
│   ├── types/index.ts           # TypeScript types & interfaces
│   ├── context/AppContext.tsx   # Global state + timer logic
│   ├── utils/
│   │   ├── storage.ts           # AsyncStorage helpers
│   │   ├── helpers.ts           # Utilities + sample data
│   │   └── theme.ts             # Dark theme + color palette
│   ├── components/
│   │   ├── TaskCard.tsx         # Swipeable task row
│   │   ├── CircularTimer.tsx    # SVG countdown ring
│   │   ├── StatsChart.tsx       # Bar chart component
│   │   └── TaskForm.tsx         # Create/edit modal
│   ├── screens/
│   │   ├── HomeScreen.tsx       # Dashboard
│   │   ├── TasksScreen.tsx      # Task manager
│   │   ├── FocusTimerScreen.tsx # Pomodoro timer
│   │   └── AnalyticsScreen.tsx  # Productivity stats
│   └── navigation/
│       └── AppNavigator.tsx     # Tab navigator setup
```

## Data Models

```ts
Task         { id, title, description?, priority, completed, createdAt, completedAt? }
FocusSession { id, taskId?, duration, startTime, endTime?, completed }
DailyStats   { date, tasksCompleted, focusMinutes, sessionsCompleted }
```

## Setup & Running

### Prerequisites

- Node.js 18+
- npm 9+
- [Expo Go](https://expo.dev/client) app on your phone, or an Android/iOS emulator

### Install & Start

```bash
# Install dependencies
npm install

# Start the Expo dev server
npx expo start

# Then:
#   Press 'a' for Android emulator
#   Press 'i' for iOS simulator (macOS only)
#   Scan the QR code with Expo Go on your phone
```

### Web Preview

```bash
npx expo start --web
```

> **Note:** Some native features (swipe gestures, haptics) may behave differently on web.

## Features

### Task Management
- Create tasks with title, optional description, and priority (High / Medium / Low)
- Edit tasks via the TaskForm modal (swipe left on a card → Edit)
- Delete tasks with confirmation dialog
- Mark tasks complete/incomplete — updates daily stats automatically
- Tasks persist across app restarts via AsyncStorage

### Focus Sessions (Pomodoro)
- 25-minute work phase → 5-minute break
- Start a free session or attach it to a specific task
- Play/Pause/Reset/Skip controls
- Session completion updates stats and logs to history
- Timer pauses automatically when app is backgrounded

### Daily Analytics
- Tasks completed counter synced with completions
- Focus minutes tracked per completed work phase
- Day streak calculated from consecutive active days
- 7-day bar chart with switchable metrics
- Task breakdown by priority (completed / total)

### Sample Data
On first launch the app seeds 7 sample tasks and 7 days of realistic stats so the interface looks populated immediately.

## Customization

| Constant | File | Default |
|---|---|---|
| Work duration | `src/context/AppContext.tsx` | 25 min |
| Break duration | `src/context/AppContext.tsx` | 5 min |
| Color palette | `src/utils/theme.ts` | Dark purple |

## License

MIT
