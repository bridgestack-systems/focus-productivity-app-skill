import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Task } from '../types';
import { COLORS } from '../utils/theme';
import { getPriorityColor, getPriorityLabel, formatDate } from '../utils/helpers';

interface Props {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onStartFocus: () => void;
}

const SWIPE_THRESHOLD = 80;

export default function TaskCard({ task, onToggle, onEdit, onDelete, onStartFocus }: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const actionOpacity = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, { dx, dy }) =>
        Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy),
      onPanResponderMove: (_, { dx }) => {
        if (dx < 0) {
          translateX.setValue(Math.max(dx, -120));
          actionOpacity.setValue(Math.min((-dx) / 120, 1));
        }
      },
      onPanResponderRelease: (_, { dx }) => {
        if (dx < -SWIPE_THRESHOLD) {
          // Hold open
          Animated.spring(translateX, { toValue: -100, useNativeDriver: true }).start();
          Animated.timing(actionOpacity, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }).start();
        } else {
          // Snap back
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
          Animated.timing(actionOpacity, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handleDelete = () => {
    Alert.alert('Delete Task', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  const priorityColor = getPriorityColor(task.priority);

  return (
    <View style={styles.wrapper}>
      {/* Swipe actions behind card */}
      <Animated.View style={[styles.actions, { opacity: actionOpacity }]}>
        <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={onEdit}>
          <MaterialIcons name="edit" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={handleDelete}>
          <MaterialIcons name="delete" size={20} color="#fff" />
        </TouchableOpacity>
      </Animated.View>

      {/* Main card */}
      <Animated.View
        style={[styles.card, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        {/* Priority stripe */}
        <View style={[styles.priorityStripe, { backgroundColor: priorityColor }]} />

        {/* Checkbox */}
        <TouchableOpacity onPress={onToggle} style={styles.checkbox} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <View
            style={[
              styles.checkboxInner,
              task.completed && { backgroundColor: priorityColor, borderColor: priorityColor },
            ]}
          >
            {task.completed && (
              <MaterialIcons name="check" size={14} color="#000" />
            )}
          </View>
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.content}>
          <Text
            style={[styles.title, task.completed && styles.titleDone]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          <View style={styles.meta}>
            <View style={[styles.priorityBadge, { borderColor: priorityColor }]}>
              <Text style={[styles.priorityText, { color: priorityColor }]}>
                {getPriorityLabel(task.priority)}
              </Text>
            </View>
            {task.completedAt && (
              <Text style={styles.dateText}>Done {formatDate(task.completedAt)}</Text>
            )}
            {!task.completedAt && (
              <Text style={styles.dateText}>{formatDate(task.createdAt)}</Text>
            )}
          </View>
        </View>

        {/* Focus button */}
        {!task.completed && (
          <TouchableOpacity onPress={onStartFocus} style={styles.focusBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialIcons name="play-circle-outline" size={26} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginVertical: 6,
  },
  actions: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 4,
    borderRadius: 14,
    overflow: 'hidden',
  },
  actionBtn: {
    width: 44,
    height: '100%' as any,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  editBtn: {
    backgroundColor: COLORS.primary,
    marginRight: 4,
  },
  deleteBtn: {
    backgroundColor: COLORS.danger,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    overflow: 'hidden',
    minHeight: 72,
  },
  priorityStripe: {
    width: 4,
    alignSelf: 'stretch',
  },
  checkbox: {
    marginHorizontal: 12,
  },
  checkboxInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  focusBtn: {
    paddingHorizontal: 12,
  },
});
