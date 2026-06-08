import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { DAILY_GOAL } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";

interface StreakBannerProps {
  streak: number;
  todayCalories: number;
}

export function StreakBanner({ streak, todayCalories }: StreakBannerProps) {
  const colors = useColors();
  const progress = Math.min(todayCalories / DAILY_GOAL, 1);
  const animWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animWidth, {
      toValue: progress,
      useNativeDriver: false,
      damping: 20,
      mass: 0.6,
      stiffness: 100,
    }).start();
  }, [progress]);

  const progressColor =
    progress >= 1 ? colors.primary : progress >= 0.6 ? "#FFD93D" : colors.primary;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.streakSection}>
          <Text style={styles.fireEmoji}>
            {streak > 0 ? "🔥" : "💤"}
          </Text>
          <View>
            <Text style={[styles.streakValue, { color: colors.foreground }]}>
              {streak > 0 ? `${streak} Day Streak` : "Start your streak!"}
            </Text>
            <Text style={[styles.streakSub, { color: colors.mutedForeground }]}>
              {streak > 0
                ? streak === 1
                  ? "Keep it up tomorrow!"
                  : "Amazing consistency!"
                : "Log a workout today"}
            </Text>
          </View>
        </View>

        <View style={styles.goalSection}>
          <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>
            Daily Goal
          </Text>
          <Text style={[styles.goalValue, { color: colors.foreground }]}>
            {todayCalories}
            <Text style={[styles.goalMax, { color: colors.mutedForeground }]}>
              {" "}/ {DAILY_GOAL} kcal
            </Text>
          </Text>
        </View>
      </View>

      <View style={[styles.barBg, { backgroundColor: colors.muted + "60" }]}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: progressColor,
              width: animWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>

      {progress >= 1 && (
        <Text style={[styles.goalReached, { color: colors.primary }]}>
          Daily goal reached!
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  streakSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fireEmoji: {
    fontSize: 28,
  },
  streakValue: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  streakSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  goalSection: {
    alignItems: "flex-end",
  },
  goalLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  goalValue: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  goalMax: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  barBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  goalReached: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    marginTop: -4,
  },
});
