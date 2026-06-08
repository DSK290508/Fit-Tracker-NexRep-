import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AnimatedPressable } from "@/components/AnimatedPressable";
import { StatCard } from "@/components/StatCard";
import { StreakBanner } from "@/components/StreakBanner";
import { WeeklyChart } from "@/components/WeeklyChart";
import { WorkoutCard } from "@/components/WorkoutCard";
import { useWorkouts } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";
import { Workout } from "@/types/workout";

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    todayWorkouts,
    deleteWorkout,
    isLoading,
    streak,
    weeklyData,
    todayCalories,
  } = useWorkouts();

  const totalMinutes = todayWorkouts.reduce((s, w) => s + w.duration, 0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 20, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
              {formatDate(new Date())}
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Today
            </Text>
          </View>
          <AnimatedPressable
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/log")}
            scaleDown={0.88}
          >
            <Text
              style={[styles.addBtnText, { color: colors.primaryForeground }]}
            >
              +
            </Text>
          </AnimatedPressable>
        </View>

        <StreakBanner streak={streak} todayCalories={todayCalories} />

        <View style={styles.statsRow}>
          <StatCard value={todayWorkouts.length} label="Workouts" accent />
          <StatCard value={totalMinutes} label="Minutes" />
          <StatCard value={todayCalories} label="Calories" />
        </View>

        <WeeklyChart data={weeklyData} />

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Exercises
          </Text>
          <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
            {todayWorkouts.length}
          </Text>
        </View>

        {todayWorkouts.length === 0 ? (
          <View
            style={[
              styles.empty,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No workouts yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Tap + to log your first exercise
            </Text>
          </View>
        ) : (
          todayWorkouts.map((workout: Workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onDelete={deleteWorkout}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  scroll: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
  title: {
    fontSize: 34,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    fontSize: 28,
    lineHeight: 32,
    fontFamily: "Inter_400Regular",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  sectionCount: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
