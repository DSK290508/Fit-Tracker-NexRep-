import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useWorkouts } from "@/context/WorkoutsContext";
import { useColors } from "@/hooks/useColors";

interface FormState {
  activityName: string;
  duration: string;
  caloriesBurned: string;
}

interface FieldError {
  activityName?: string;
  duration?: string;
  caloriesBurned?: string;
}

const QUICK_ACTIVITIES = [
  "Running",
  "Cycling",
  "Swimming",
  "HIIT",
  "Yoga",
  "Walking",
  "Weights",
];

export default function LogScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addWorkout } = useWorkouts();

  const [form, setForm] = useState<FormState>({
    activityName: "",
    duration: "",
    caloriesBurned: "",
  });
  const [errors, setErrors] = useState<FieldError>({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const durationRef = useRef<TextInput>(null);
  const caloriesRef = useRef<TextInput>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  function validate(): boolean {
    const newErrors: FieldError = {};
    if (!form.activityName.trim()) {
      newErrors.activityName = "Activity name is required";
    }
    const dur = Number(form.duration);
    if (!form.duration || isNaN(dur) || dur <= 0) {
      newErrors.duration = "Enter a valid duration";
    }
    const cal = Number(form.caloriesBurned);
    if (!form.caloriesBurned || isNaN(cal) || cal < 0) {
      newErrors.caloriesBurned = "Enter valid calories";
    }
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
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSuccess(true);
    setForm({ activityName: "", duration: "", caloriesBurned: "" });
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
            <Feather name="check-circle" size={18} color={colors.primary} />
            <Text style={[styles.successText, { color: colors.primary }]}>
              Workout logged successfully!
            </Text>
          </View>
        )}

        <Text style={[styles.quickLabel, { color: colors.mutedForeground }]}>
          Quick select
        </Text>
        <View style={styles.quickRow}>
          {QUICK_ACTIVITIES.map((act) => (
            <TouchableOpacity
              key={act}
              style={[
                styles.quickChip,
                {
                  backgroundColor:
                    form.activityName === act
                      ? colors.primary
                      : colors.card,
                  borderColor:
                    form.activityName === act
                      ? colors.primary
                      : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setForm((f) => ({ ...f, activityName: act }));
                setErrors((e) => ({ ...e, activityName: undefined }));
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.quickChipText,
                  {
                    color:
                      form.activityName === act
                        ? colors.primaryForeground
                        : colors.foreground,
                  },
                ]}
              >
                {act}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FieldBlock label="Activity Name" error={errors.activityName}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: errors.activityName
                  ? colors.destructive
                  : colors.border,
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
                    borderColor: errors.duration
                      ? colors.destructive
                      : colors.border,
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
                    borderColor: errors.caloriesBurned
                      ? colors.destructive
                      : colors.border,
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

        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: submitting ? colors.secondary : colors.primary },
          ]}
          onPress={handleSubmit}
          activeOpacity={0.85}
          disabled={submitting}
        >
          <Feather
            name="check"
            size={20}
            color={colors.primaryForeground}
          />
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>
            {submitting ? "Saving..." : "Log Workout"}
          </Text>
        </TouchableOpacity>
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
    marginBottom: 28,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  successText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  quickLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  quickChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  quickChipText: {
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
  halfField: {
    flex: 1,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  submitText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
