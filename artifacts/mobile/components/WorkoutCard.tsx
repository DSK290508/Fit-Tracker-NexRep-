import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AnimatedPressable } from "@/components/AnimatedPressable";
import { useColors } from "@/hooks/useColors";
import { Workout } from "@/types/workout";

interface WorkoutCardProps {
  workout: Workout;
  onDelete: (id: string) => void;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function WorkoutCard({ workout, onDelete }: WorkoutCardProps) {
  const colors = useColors();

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
    <AnimatedPressable
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      onPress={() => {}}
      scaleDown={0.97}
    >
      <View style={styles.content}>
        <Text
          style={[styles.name, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {workout.activityName}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {workout.duration} min
          </Text>
          <Text style={[styles.metaDot, { color: colors.border }]}>·</Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {workout.caloriesBurned} kcal
          </Text>
          <Text style={[styles.metaDot, { color: colors.border }]}>·</Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {formatTime(workout.createdAt)}
          </Text>
        </View>
      </View>
      <AnimatedPressable
        onPress={handleDelete}
        style={[styles.deleteBtn, { backgroundColor: colors.muted }]}
        scaleDown={0.88}
      >
        <Text style={[styles.deleteBtnText, { color: colors.mutedForeground }]}>
          ×
        </Text>
      </AnimatedPressable>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
  },
  content: {
    flex: 1,
    gap: 5,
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
  metaText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  metaDot: {
    fontSize: 12,
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtnText: {
    fontSize: 20,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
});
