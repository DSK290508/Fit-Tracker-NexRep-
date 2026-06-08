import {
  Activity,
  Clock,
  Flame,
  Heart,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

const ICON_MAP: Record<string, LucideIcon> = {
  activity: Activity,
  clock: Clock,
  zap: Zap,
  flame: Flame,
  heart: Heart,
  "trending-up": TrendingUp,
};

interface StatCardProps {
  icon: keyof typeof ICON_MAP;
  value: string | number;
  label: string;
  accent?: boolean;
}

export function StatCard({ icon, value, label, accent }: StatCardProps) {
  const colors = useColors();
  const IconComponent = ICON_MAP[icon] ?? Activity;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: accent ? colors.primary : colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: accent
              ? "rgba(0,0,0,0.15)"
              : colors.secondary + "66",
          },
        ]}
      >
        <IconComponent
          size={18}
          color={accent ? colors.primaryForeground : colors.primary}
        />
      </View>
      <Text
        style={[
          styles.value,
          { color: accent ? colors.primaryForeground : colors.foreground },
        ]}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text
        style={[
          styles.label,
          {
            color: accent
              ? colors.primaryForeground + "AA"
              : colors.mutedForeground,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  value: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
