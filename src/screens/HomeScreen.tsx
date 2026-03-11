import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useApp } from '../context/AppContext';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import { COLORS } from '../utils/theme';
import { calculateStreak } from '../utils/helpers';
import { RootTabParamList, Task, Priority } from '../types';

type Nav = BottomTabNavigationProp<RootTabParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { tasks, addTask, updateTask, deleteTask, toggleTaskComplete, todayStats, stats, isLoading } =
    useApp();
  const [showForm, setShowForm] = useState(false);

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const todayTasks = tasks.filter(t => !t.completed).slice(0, 5);
  const streak = calculateStreak(stats);

  const handleSave = (title: string, priority: Priority, description?: string) => {
    addTask(title, priority, description);
  };

  const handleStartFocus = (taskId: string) => {
    navigation.navigate('Focus', { taskId });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Greeting */}
        <View style={styles.greeting}>
          <Text style={styles.greetingLabel}>Good {getTimeOfDay()}</Text>
          <Text style={styles.greetingTitle}>Let's get focused</Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard
            icon="check-circle"
            value={todayStats.tasksCompleted}
            label="Done today"
            color={COLORS.secondary}
          />
          <StatCard
            icon="timer"
            value={todayStats.focusMinutes}
            label="Focus mins"
            color={COLORS.primary}
          />
          <StatCard
            icon="local-fire-department"
            value={streak}
            label="Day streak"
            color={COLORS.warning}
          />
        </View>

        {/* Quick start focus */}
        <TouchableOpacity
          style={styles.focusBanner}
          onPress={() => navigation.navigate('Focus', {})}
          activeOpacity={0.85}
        >
          <View style={styles.focusBannerLeft}>
            <MaterialIcons name="radio-button-checked" size={28} color={COLORS.primary} />
            <View>
              <Text style={styles.focusBannerTitle}>Start Focus Session</Text>
              <Text style={styles.focusBannerSub}>25 min work · 5 min break</Text>
            </View>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* Today's tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Tasks</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {todayTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="task-alt" size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>All tasks done!</Text>
            <Text style={styles.emptySubText}>Add new tasks to keep momentum</Text>
          </View>
        ) : (
          todayTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={() => toggleTaskComplete(task.id)}
              onEdit={() => {}}
              onDelete={() => deleteTask(task.id)}
              onStartFocus={() => handleStartFocus(task.id)}
            />
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowForm(true)}>
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <TaskForm
        visible={showForm}
        onSave={handleSave}
        onClose={() => setShowForm(false)}
      />
    </View>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <View style={[statStyles.card, { borderColor: color + '33' }]}>
      <MaterialIcons name={icon} size={22} color={color} />
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

function getTimeOfDay(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  label: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
  },
  scroll: {
    paddingTop: 16,
  },
  greeting: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  greetingLabel: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  greetingTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  focusBanner: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.primary + '44',
  },
  focusBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  focusBannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  focusBannerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAll: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  emptySubText: {
    fontSize: 14,
    color: COLORS.border,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
});
