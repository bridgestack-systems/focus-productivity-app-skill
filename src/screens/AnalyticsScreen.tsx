import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import StatsChart from '../components/StatsChart';
import { COLORS } from '../utils/theme';
import { calculateStreak } from '../utils/helpers';

type Metric = 'tasksCompleted' | 'focusMinutes' | 'sessionsCompleted';

export default function AnalyticsScreen() {
  const { stats, tasks, sessions } = useApp();
  const [metric, setMetric] = useState<Metric>('focusMinutes');

  // Last 7 days of stats (pad with zeros if missing)
  const weekStats = getLast7DaysStats(stats);

  const totalFocusMinutes = stats.reduce((s, d) => s + d.focusMinutes, 0);
  const totalTasksDone = tasks.filter(t => t.completed).length;
  const totalSessions = sessions.filter(s => s.completed).length;
  const streak = calculateStreak(stats);

  const weekFocusMinutes = weekStats.reduce((s, d) => s + d.focusMinutes, 0);
  const weekTasksDone = weekStats.reduce((s, d) => s + d.tasksCompleted, 0);

  const metricConfig: Record<Metric, { label: string; color: string; unit: string }> = {
    focusMinutes: { label: 'Focus Minutes', color: COLORS.primary, unit: 'min' },
    tasksCompleted: { label: 'Tasks Completed', color: COLORS.secondary, unit: 'tasks' },
    sessionsCompleted: { label: 'Sessions', color: COLORS.warning, unit: 'sessions' },
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Headline stats */}
      <View style={styles.headline}>
        <HeadlineStat
          icon="local-fire-department"
          value={streak}
          label="Day Streak"
          color={COLORS.warning}
        />
        <HeadlineStat
          icon="timer"
          value={totalFocusMinutes}
          label="Total Mins"
          color={COLORS.primary}
        />
        <HeadlineStat
          icon="check-circle"
          value={totalTasksDone}
          label="All-Time Done"
          color={COLORS.secondary}
        />
      </View>

      {/* Weekly summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>This Week</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{weekFocusMinutes}</Text>
            <Text style={styles.summaryLabel}>Focus minutes</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{weekTasksDone}</Text>
            <Text style={styles.summaryLabel}>Tasks done</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalSessions}</Text>
            <Text style={styles.summaryLabel}>Sessions</Text>
          </View>
        </View>
      </View>

      {/* Chart section */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>7-Day Activity</Text>

        {/* Metric selector */}
        <View style={styles.metricRow}>
          {(Object.keys(metricConfig) as Metric[]).map(m => {
            const cfg = metricConfig[m];
            const active = metric === m;
            return (
              <TouchableOpacity
                key={m}
                style={[
                  styles.metricBtn,
                  active && { backgroundColor: cfg.color + '22', borderColor: cfg.color },
                ]}
                onPress={() => setMetric(m)}
              >
                <Text
                  style={[
                    styles.metricBtnText,
                    active && { color: cfg.color, fontWeight: '700' },
                  ]}
                >
                  {cfg.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <StatsChart
          stats={weekStats}
          metric={metric}
          color={metricConfig[metric].color}
        />

        <Text style={styles.chartNote}>
          Total this week:{' '}
          <Text style={{ color: metricConfig[metric].color, fontWeight: '700' }}>
            {weekStats.reduce((s, d) => s + d[metric], 0)} {metricConfig[metric].unit}
          </Text>
        </Text>
      </View>

      {/* Task breakdown */}
      <View style={styles.breakdownCard}>
        <Text style={styles.breakdownTitle}>Task Breakdown</Text>

        {(['high', 'medium', 'low'] as const).map(priority => {
          const all = tasks.filter(t => t.priority === priority);
          const done = all.filter(t => t.completed);
          const pct = all.length > 0 ? (done.length / all.length) * 100 : 0;
          const colors = { high: COLORS.high, medium: COLORS.medium, low: COLORS.low };
          const color = colors[priority];

          return (
            <View key={priority} style={styles.breakdownRow}>
              <View style={styles.breakdownLeft}>
                <View style={[styles.breakdownDot, { backgroundColor: color }]} />
                <Text style={styles.breakdownLabel}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </Text>
              </View>
              <View style={styles.breakdownBar}>
                <View
                  style={[
                    styles.breakdownFill,
                    { width: `${pct}%` as any, backgroundColor: color },
                  ]}
                />
              </View>
              <Text style={styles.breakdownCount}>
                {done.length}/{all.length}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function HeadlineStat({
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
    <View style={[hlStyles.card, { borderColor: color + '33' }]}>
      <MaterialIcons name={icon} size={24} color={color} />
      <Text style={hlStyles.value}>{value}</Text>
      <Text style={hlStyles.label}>{label}</Text>
    </View>
  );
}

function getLast7DaysStats(stats: ReturnType<typeof useApp>['stats']) {
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const found = stats.find(s => s.date === key);
    result.push(
      found ?? { date: key, tasksCompleted: 0, focusMinutes: 0, sessionsCompleted: 0 }
    );
  }
  return result;
}

const hlStyles = StyleSheet.create({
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
    fontSize: 26,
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
  content: {
    padding: 16,
    paddingTop: 16,
  },
  headline: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  chartCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  metricBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricBtnText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  chartNote: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  breakdownCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 72,
    gap: 8,
  },
  breakdownDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  breakdownLabel: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
  },
  breakdownBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 4,
    overflow: 'hidden',
  },
  breakdownFill: {
    height: '100%',
    borderRadius: 4,
    minWidth: 4,
  },
  breakdownCount: {
    fontSize: 12,
    color: COLORS.textMuted,
    width: 36,
    textAlign: 'right',
  },
});
