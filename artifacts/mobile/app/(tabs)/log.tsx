import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AnimatedPressable } from "@/components/AnimatedPressable";
import { CATEGORIES, CATEGORY_COLORS, PRESETS } from "@/constants/categories";
import { useWorkouts } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";
import { WorkoutCategory } from "@/types/workout";

interface FormState {
  activityName: string;
  duration: string;
  caloriesBurned: string;
  category: WorkoutCategory;
}

interface FieldError {
  activityName?: string;
  duration?: string;
  caloriesBurned?: string;
}

export default function LogScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addWorkout } = useWorkouts();

  const [form, setForm] = useState<FormState>({
    activityName: "",
    duration: "",
    caloriesBurned: "",
    category: "Cardio",
  });
  const [errors, setErrors] = useState<FieldError>({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const durationRef = useRef<TextInput>(null);
  const caloriesRef = useRef<TextInput>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  function validate(): boolean {
    const newErrors: FieldError = {};
    if (!form.activityName.trim()) newErrors.activityName = "Activity name is required";
    const dur = Number(form.duration);
    if (!form.duration || isNaN(dur) || dur <= 0) newErrors.duration = "Enter a valid duration";
    const cal = Number(form.caloriesBurned);
    if (!form.caloriesBurned || isNaN(cal) || cal < 0) newErrors.caloriesBurned = "Enter valid calories";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSubmitting(true);
    await addWorkout({
      activityName: form.activityName.trim(),
      duration: Number(form.duration),
      caloriesBurned: Number(form.caloriesBurned),
      category: form.category,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSuccess(true);
    setForm({ activityName: "", duration: "", caloriesBurned: "", category: "Cardio" });
    setErrors({});
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 2500);
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollView
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 20, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>
          Log Exercise
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Track your workout details
        </Text>

        {success && (
          <View
            style={[
              styles.successBanner,
              { backgroundColor: colors.secondary, borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.successText, { color: colors.primary }]}>
              Workout logged!
            </Text>
          </View>
        )}

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Quick presets
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsRow}
        >
          {PRESETS.map((preset) => (
            <AnimatedPressable
              key={preset.label}
              style={[
                styles.presetCard,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    form.activityName === preset.activityName
                      ? CATEGORY_COLORS[preset.category]
                      : colors.border,
                  borderWidth:
                    form.activityName === preset.activityName ? 2 : 1,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setForm({
                  activityName: preset.activityName,
                  duration: String(preset.duration),
                  caloriesBurned: String(preset.caloriesBurned),
                  category: preset.category,
                });
                setErrors({});
              }}
              scaleDown={0.91}
            >
              <View
                style={[
                  styles.presetDot,
                  { backgroundColor: CATEGORY_COLORS[preset.category] },
                ]}
              />
              <Text
                style={[styles.presetName, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {preset.label}
              </Text>
              <Text
                style={[styles.presetMeta, { color: colors.mutedForeground }]}
              >
                {preset.duration}m · {preset.caloriesBurned}kcal
              </Text>
            </AnimatedPressable>
          ))}
        </ScrollView>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Category
        </Text>
        <View style={styles.categoryRow}>
          {CATEGORIES.map((cat) => (
            <AnimatedPressable
              key={cat}
              style={[
                styles.catChip,
                {
                  backgroundColor:
                    form.category === cat
                      ? CATEGORY_COLORS[cat]
                      : colors.card,
                  borderColor:
                    form.category === cat
                      ? CATEGORY_COLORS[cat]
                      : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setForm((f) => ({ ...f, category: cat }));
              }}
              scaleDown={0.92}
            >
              <Text
                style={[
                  styles.catChipText,
                  {
                    color:
                      form.category === cat ? "#000" : colors.foreground,
                  },
                ]}
              >
                {cat}
              </Text>
            </AnimatedPressable>
          ))}
        </View>

        <FieldBlock label="Activity Name" error={errors.activityName}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: errors.activityName ? colors.destructive : colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="e.g. Morning Run"
            placeholderTextColor={colors.mutedForeground}
            value={form.activityName}
            onChangeText={(t) => {
              setForm((f) => ({ ...f, activityName: t }));
              setErrors((e) => ({ ...e, activityName: undefined }));
            }}
            returnKeyType="next"
            onSubmitEditing={() => durationRef.current?.focus()}
          />
        </FieldBlock>

        <View style={styles.row}>
          <View style={styles.halfField}>
            <FieldBlock label="Duration (min)" error={errors.duration}>
              <TextInput
                ref={durationRef}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    borderColor: errors.duration ? colors.destructive : colors.border,
                    color: colors.foreground,
                  },
                ]}
                placeholder="30"
                placeholderTextColor={colors.mutedForeground}
                value={form.duration}
                onChangeText={(t) => {
                  setForm((f) => ({ ...f, duration: t }));
                  setErrors((e) => ({ ...e, duration: undefined }));
                }}
                keyboardType="numeric"
                returnKeyType="next"
                onSubmitEditing={() => caloriesRef.current?.focus()}
              />
            </FieldBlock>
          </View>
          <View style={styles.halfField}>
            <FieldBlock label="Calories Burned" error={errors.caloriesBurned}>
              <TextInput
                ref={caloriesRef}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    borderColor: errors.caloriesBurned ? colors.destructive : colors.border,
                    color: colors.foreground,
                  },
                ]}
                placeholder="250"
                placeholderTextColor={colors.mutedForeground}
                value={form.caloriesBurned}
                onChangeText={(t) => {
                  setForm((f) => ({ ...f, caloriesBurned: t }));
                  setErrors((e) => ({ ...e, caloriesBurned: undefined }));
                }}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
            </FieldBlock>
          </View>
        </View>

        <AnimatedPressable
          style={[
            styles.submitBtn,
            { backgroundColor: submitting ? colors.secondary : colors.primary },
          ]}
          onPress={handleSubmit}
          scaleDown={0.96}
        >
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>
            {submitting ? "Saving..." : "Log Workout"}
          </Text>
        </AnimatedPressable>
      </KeyboardAwareScrollView>
    </View>
  );
}

function FieldBlock({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.fieldBlock}>
      <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
        {label}
      </Text>
      {children}
      {error ? (
        <Text style={[styles.errorText, { color: colors.destructive }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: {
    fontSize: 34,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
  },
  successBanner: {
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  successText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  presetsRow: {
    gap: 10,
    paddingRight: 20,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  presetCard: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 4,
    minWidth: 100,
  },
  presetDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  presetName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  presetMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  fieldBlock: {
    marginBottom: 18,
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  errorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: { flex: 1 },
  submitBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  submitText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
