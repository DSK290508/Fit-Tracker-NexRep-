import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { Workout } from "@/types/workout";

interface WorkoutCardProps {
  workout: Workout;
  onDelete: (id: string) => void;
}

const ACTIVITY_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  running: "activity",
  run: "activity",
  cycling: "wind",
  cycle: "wind",
  bike: "wind",
  swimming: "droplet",
  swim: "droplet",
  yoga: "heart",
  weights: "trending-up",
  gym: "trending-up",
  walking: "map",
  walk: "map",
  hiit: "zap",
  default: "activity",
};

function getActivityIcon(name: string): keyof typeof Feather.glyphMap {
  const lower = name.toLowerCase();
  for (const key of Object.keys(ACTIVITY_ICONS)) {
    if (lower.includes(key)) return ACTIVITY_ICONS[key];
  }
  return ACTIVITY_ICONS.default;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function WorkoutCard({ workout, onDelete }: WorkoutCardProps) {
  const colors = useColors();
  const icon = getActivityIcon(workout.activityName);

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Delete Workout", "Remove this entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(workout.id),
      },
    ]);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[styles.iconWrap, { backgroundColor: colors.secondary + "55" }]}
      >
        <Feather name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.content}>
        <Text
          style={[styles.name, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {workout.activityName}
        </Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {workout.duration} min
            </Text>
          </View>
          <View style={styles.metaDot} />
          <View style={styles.metaItem}>
            <Feather name="zap" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {workout.caloriesBurned} kcal
            </Text>
          </View>
          <View style={styles.metaDot} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {formatTime(workout.createdAt)}
          </Text>
        </View>
      </View>
      <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} hitSlop={8}>
        <Feather name="trash-2" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "#555",
  },
  deleteBtn: {
    padding: 4,
  },
});
