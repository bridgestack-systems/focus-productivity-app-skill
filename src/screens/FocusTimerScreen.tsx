import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import CircularTimer from '../components/CircularTimer';
import { COLORS } from '../utils/theme';
import { RootTabParamList } from '../types';
import { getPriorityColor, getPriorityLabel } from '../utils/helpers';

type Route = RouteProp<RootTabParamList, 'Focus'>;

const WORK_SECS = 25 * 60;
const BREAK_SECS = 5 * 60;

export default function FocusTimerScreen() {
  const route = useRoute<Route>();
  const taskId = route.params?.taskId;
  const { tasks, timer, startTimer, pauseTimer, resetTimer, skipPhase, sessions } = useApp();

  const currentTask = tasks.find(t => t.id === (timer.currentTaskId ?? taskId));

  const totalSecs = timer.phase === 'break' ? BREAK_SECS : WORK_SECS;

  const completedToday = sessions.filter(s => {
    const today = new Date().toISOString().split('T')[0];
    return s.completed && s.startTime.startsWith(today);
  }).length;

  const handleMainAction = () => {
    if (timer.phase === 'idle') {
      startTimer(taskId);
    } else {
      pauseTimer();
    }
  };

  const phaseColor = timer.phase === 'work' ? COLORS.primary : COLORS.secondary;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Phase header */}
      <View style={styles.phaseHeader}>
        <View style={[styles.phasePill, { backgroundColor: phaseColor + '22', borderColor: phaseColor + '44' }]}>
          <View style={[styles.phaseDot, { backgroundColor: phaseColor }]} />
          <Text style={[styles.phaseText, { color: phaseColor }]}>
            {timer.phase === 'work'
              ? 'Deep Work'
              : timer.phase === 'break'
              ? 'Break Time'
              : 'Ready to Focus'}
          </Text>
        </View>
        <Text style={styles.sessionCount}>{completedToday} sessions today</Text>
      </View>

      {/* Timer */}
      <View style={styles.timerContainer}>
        <CircularTimer
          secondsLeft={timer.secondsLeft}
          totalSeconds={totalSecs}
          phase={timer.phase}
          size={260}
        />
      </View>

      {/* Current task */}
      {currentTask ? (
        <View style={styles.taskCard}>
          <View style={styles.taskCardLeft}>
            <View
              style={[
                styles.taskPriorityDot,
                { backgroundColor: getPriorityColor(currentTask.priority) },
              ]}
            />
            <View>
              <Text style={styles.taskCardLabel}>Working on</Text>
              <Text style={styles.taskCardTitle} numberOfLines={2}>
                {currentTask.title}
              </Text>
              <Text style={[styles.taskCardPriority, { color: getPriorityColor(currentTask.priority) }]}>
                {getPriorityLabel(currentTask.priority)} priority
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.noTaskCard}>
          <MaterialIcons name="flare" size={20} color={COLORS.textMuted} />
          <Text style={styles.noTaskText}>Free focus session — no specific task</Text>
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        {/* Reset */}
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={resetTimer}
          disabled={timer.phase === 'idle'}
        >
          <MaterialIcons
            name="refresh"
            size={26}
            color={timer.phase === 'idle' ? COLORS.border : COLORS.textMuted}
          />
        </TouchableOpacity>

        {/* Main play/pause */}
        <TouchableOpacity
          style={[styles.mainBtn, { backgroundColor: phaseColor }]}
          onPress={handleMainAction}
        >
          <MaterialIcons
            name={
              timer.phase === 'idle'
                ? 'play-arrow'
                : timer.isRunning
                ? 'pause'
                : 'play-arrow'
            }
            size={40}
            color="#fff"
          />
        </TouchableOpacity>

        {/* Skip */}
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={skipPhase}
          disabled={timer.phase === 'idle'}
        >
          <MaterialIcons
            name="skip-next"
            size={26}
            color={timer.phase === 'idle' ? COLORS.border : COLORS.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Tips */}
      <View style={styles.tip}>
        <MaterialIcons name="lightbulb-outline" size={16} color={COLORS.textMuted} />
        <Text style={styles.tipText}>
          {timer.phase === 'work'
            ? 'Stay focused. Silence notifications and avoid distractions.'
            : timer.phase === 'break'
            ? 'Step away, stretch, or grab some water.'
            : 'Select a task and hit play to start your focus session.'}
        </Text>
      </View>

      {/* Session history row */}
      <View style={styles.historyRow}>
        {Array.from({ length: Math.min(completedToday, 8) }).map((_, i) => (
          <View key={i} style={[styles.sessionDot, { backgroundColor: COLORS.primary }]} />
        ))}
        {Array.from({ length: Math.max(0, 4 - completedToday) }).map((_, i) => (
          <View key={`e-${i}`} style={[styles.sessionDot, { backgroundColor: COLORS.border }]} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  phaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 32,
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  phaseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  phaseText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  sessionCount: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  timerContainer: {
    marginBottom: 32,
  },
  taskCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskCardLeft: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  taskPriorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  taskCardLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  taskCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  taskCardPriority: {
    fontSize: 12,
    fontWeight: '600',
  },
  noTaskCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  noTaskText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 28,
  },
  controlBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mainBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  tip: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    width: '100%',
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  historyRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  sessionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
