import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { TimerPhase } from '../types';
import { COLORS } from '../utils/theme';
import { formatTime } from '../utils/helpers';

interface Props {
  secondsLeft: number;
  totalSeconds: number;
  phase: TimerPhase;
  size?: number;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function CircularTimer({
  secondsLeft,
  totalSeconds,
  phase,
  size = 240,
}: Props) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = secondsLeft / totalSeconds;
  const strokeDashoffset = circumference * (1 - progress);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (phase === 'idle') return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [phase, pulseAnim]);

  const trackColor = phase === 'work' ? COLORS.primary : COLORS.secondary;
  const glowColor = phase === 'work' ? '#7C6FF733' : '#69F0AE33';
  const phaseLabel = phase === 'work' ? 'FOCUS' : phase === 'break' ? 'BREAK' : 'READY';

  const cx = size / 2;
  const cy = size / 2;

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: pulseAnim }] }]}>
      {/* Glow ring */}
      <View
        style={[
          styles.glow,
          {
            width: size + 20,
            height: size + 20,
            borderRadius: (size + 20) / 2,
            backgroundColor: glowColor,
          },
        ]}
      />

      <Svg width={size} height={size}>
        {/* Background track */}
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={COLORS.surfaceVariant}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress arc */}
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${cx}, ${cy}`}
        />
      </Svg>

      {/* Center content */}
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={[styles.phaseLabel, { color: trackColor }]}>{phaseLabel}</Text>
        <Text style={styles.timeText}>{formatTime(secondsLeft)}</Text>
        <Text style={styles.progressText}>
          {Math.round(progress * 100)}%
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    opacity: 0.5,
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 4,
  },
  timeText: {
    fontSize: 52,
    fontWeight: '200',
    color: COLORS.text,
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
  progressText: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
