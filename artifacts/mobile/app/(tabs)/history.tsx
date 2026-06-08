import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WorkoutCard } from "@/components/WorkoutCard";
import { useWorkouts } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";
import { Workout } from "@/types/workout";

interface Section {
  title: string;
  data: Workout[];
  totalMinutes: number;
  totalCalories: number;
}

function formatSectionDate(dateStr: string) {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  if (dateStr === today) return "Today";
  if (dateStr === yesterday) return "Yesterday";
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { workouts, deleteWorkout, isLoading } = useWorkouts();

  const sections: Section[] = useMemo(() => {
    const map: Record<string, Workout[]> = {};
    for (const w of workouts) {
      const day = w.createdAt.split("T")[0];
      if (!map[day]) map[day] = [];
      map[day].push(w);
    }
    return Object.entries(map)
      .sort(([a], [b]) => (a < b ? 1 : -1))
      .map(([date, items]) => ({
        title: formatSectionDate(date),
        data: items,
        totalMinutes: items.reduce((s, w) => s + w.duration, 0),
        totalCalories: items.reduce((s, w) => s + w.caloriesBurned, 0),
      }));
  }, [workouts]);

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
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingTop: topPad + 20, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={[styles.title, { color: colors.foreground }]}>
            History
          </Text>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.empty,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather
              name="calendar"
              size={36}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No history yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Start logging workouts to see them here
            </Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text
              style={[styles.sectionTitle, { color: colors.foreground }]}
            >
              {section.title}
            </Text>
            <View style={styles.sectionMeta}>
              <Feather
                name="clock"
                size={11}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.sectionMetaText, { color: colors.mutedForeground }]}
              >
                {section.totalMinutes} min
              </Text>
              <Text style={{ color: colors.border }}> · </Text>
              <Feather name="zap" size={11} color={colors.mutedForeground} />
              <Text
                style={[styles.sectionMetaText, { color: colors.mutedForeground }]}
              >
                {section.totalCalories} kcal
              </Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <WorkoutCard workout={item} onDelete={deleteWorkout} />
        )}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { paddingHorizontal: 20 },
  title: {
    fontSize: 34,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  sectionMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionMetaText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 48,
    gap: 10,
    marginTop: 20,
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
