import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DailyStats } from '../types';
import { COLORS } from '../utils/theme';
import { getWeekDayLabel } from '../utils/helpers';

interface Props {
  stats: DailyStats[];
  metric: 'tasksCompleted' | 'focusMinutes' | 'sessionsCompleted';
  color?: string;
}

export default function StatsChart({ stats, metric, color = COLORS.primary }: Props) {
  const values = stats.map(s => s[metric]);
  const maxValue = Math.max(...values, 1);
  const BAR_HEIGHT = 120;

  return (
    <View style={styles.container}>
      <View style={styles.chart}>
        {stats.map((stat, i) => {
          const barH = Math.max((values[i] / maxValue) * BAR_HEIGHT, 4);
          const isToday = i === stats.length - 1;

          return (
            <View key={stat.date} style={styles.barGroup}>
              {/* Value label */}
              <Text style={[styles.valueLabel, isToday && { color }]}>
                {values[i] > 0 ? values[i] : ''}
              </Text>

              {/* Bar track */}
              <View style={[styles.barTrack, { height: BAR_HEIGHT }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barH,
                      backgroundColor: isToday ? color : COLORS.surfaceVariant,
                      opacity: isToday ? 1 : 0.7,
                    },
                  ]}
                />
              </View>

              {/* Day label */}
              <Text style={[styles.dayLabel, isToday && { color, fontWeight: '700' }]}>
                {getWeekDayLabel(stat.date)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  valueLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    height: 14,
  },
  barTrack: {
    width: 28,
    justifyContent: 'flex-end',
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceVariant + '40',
  },
  bar: {
    width: '100%',
    borderRadius: 6,
  },
  dayLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
