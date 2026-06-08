import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { CATEGORY_COLORS } from "@/constants/categories";
import { useColors } from "@/hooks/useColors";
import { DayData } from "@/types/workout";

const CHART_HEIGHT = 80;

interface BarProps {
  day: DayData;
  maxCalories: number;
  index: number;
}

function Bar({ day, maxCalories, index }: BarProps) {
  const colors = useColors();
  const animHeight = useRef(new Animated.Value(0)).current;
  const animOpacity = useRef(new Animated.Value(0)).current;

  const targetHeight =
    day.calories > 0
      ? Math.max((day.calories / maxCalories) * CHART_HEIGHT, 6)
      : 0;

  const barColor =
    day.calories > 0
      ? CATEGORY_COLORS[day.dominantCategory]
      : colors.muted + "80";

  useEffect(() => {
    Animated.parallel([
      Animated.spring(animHeight, {
        toValue: targetHeight,
        useNativeDriver: false,
        delay: index * 60,
        damping: 16,
        mass: 0.7,
        stiffness: 120,
      }),
      Animated.timing(animOpacity, {
        toValue: 1,
        useNativeDriver: false,
        duration: 300,
        delay: index * 60,
      }),
    ]).start();
  }, [targetHeight]);

  return (
    <Animated.View style={[styles.barCol, { opacity: animOpacity }]}>
      {day.calories > 0 && (
        <Text
          style={[
            styles.valueLabel,
            {
              color: day.isToday ? colors.foreground : colors.mutedForeground,
            },
          ]}
          numberOfLines={1}
        >
          {day.calories}
        </Text>
      )}
      <View style={[styles.barTrack, { backgroundColor: colors.muted + "40" }]}>
        <Animated.View
          style={[
            styles.bar,
            {
              height: animHeight,
              backgroundColor: barColor,
              borderRadius: day.isToday ? 6 : 4,
            },
          ]}
        />
      </View>
      <Text
        style={[
          styles.dayLabel,
          {
            color: day.isToday ? colors.primary : colors.mutedForeground,
            fontFamily: day.isToday ? "Inter_700Bold" : "Inter_400Regular",
          },
        ]}
      >
        {day.dayLabel}
      </Text>
    </Animated.View>
  );
}

interface WeeklyChartProps {
  data: DayData[];
}

export function WeeklyChart({ data }: WeeklyChartProps) {
  const colors = useColors();
  const maxCalories = Math.max(...data.map((d) => d.calories), 1);
  const totalWeekCalories = data.reduce((s, d) => s + d.calories, 0);
  const totalWeekMinutes = data.reduce((s, d) => s + d.minutes, 0);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          This Week
        </Text>
        <View style={styles.headerMeta}>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {totalWeekCalories} kcal
          </Text>
          <Text style={[styles.metaDot, { color: colors.border }]}>·</Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {totalWeekMinutes} min
          </Text>
        </View>
      </View>

      <View style={styles.barsRow}>
        {data.map((day, i) => (
          <Bar key={day.dayLabel} day={day} maxCalories={maxCalories} index={i} />
        ))}
      </View>

      <View style={styles.legend}>
        {(["Cardio", "Strength", "Flexibility", "Sport", "Other"] as const).map(
          (cat) => {
            const hasData = data.some((d) => d.dominantCategory === cat && d.calories > 0);
            if (!hasData) return null;
            return (
              <View key={cat} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: CATEGORY_COLORS[cat] },
                  ]}
                />
                <Text
                  style={[styles.legendLabel, { color: colors.mutedForeground }]}
                >
                  {cat}
                </Text>
              </View>
            );
          }
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  headerMeta: {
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
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: CHART_HEIGHT + 40,
    paddingBottom: 22,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    justifyContent: "flex-end",
  },
  valueLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  barTrack: {
    width: "70%",
    height: CHART_HEIGHT,
    borderRadius: 4,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
  },
  dayLabel: {
    fontSize: 11,
    textAlign: "center",
    position: "absolute",
    bottom: 0,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
