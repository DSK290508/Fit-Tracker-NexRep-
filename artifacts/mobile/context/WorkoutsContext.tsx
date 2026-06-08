import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { DayData, Workout, WorkoutCategory } from "@/types/workout";

const STORAGE_KEY = "@fitness_tracker_workouts_v2";
export const DAILY_GOAL = 500;

interface WorkoutsContextValue {
  workouts: Workout[];
  todayWorkouts: Workout[];
  addWorkout: (data: Omit<Workout, "id" | "createdAt">) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  isLoading: boolean;
  streak: number;
  weeklyData: DayData[];
  todayCalories: number;
}

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

function getDateString(offsetDays: number) {
  return new Date(Date.now() - offsetDays * 86400000)
    .toISOString()
    .split("T")[0];
}

export function WorkoutsProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Workout[];
          setWorkouts(parsed.map((w) => ({ category: "Other", ...w })));
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const persist = useCallback(async (next: Workout[]) => {
    setWorkouts(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addWorkout = useCallback(
    async (data: Omit<Workout, "id" | "createdAt">) => {
      const newWorkout: Workout = {
        ...data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      await persist([newWorkout, ...workouts]);
    },
    [workouts, persist]
  );

  const deleteWorkout = useCallback(
    async (id: string) => {
      await persist(workouts.filter((w) => w.id !== id));
    },
    [workouts, persist]
  );

  const todayWorkouts = useMemo(
    () => workouts.filter((w) => w.createdAt.split("T")[0] === getTodayString()),
    [workouts]
  );

  const todayCalories = useMemo(
    () => todayWorkouts.reduce((s, w) => s + w.caloriesBurned, 0),
    [todayWorkouts]
  );

  const streak = useMemo(() => {
    const workoutDays = new Set(workouts.map((w) => w.createdAt.split("T")[0]));
    const today = getTodayString();
    const yesterday = getDateString(1);

    const startDay = workoutDays.has(today)
      ? today
      : workoutDays.has(yesterday)
      ? yesterday
      : null;
    if (!startDay) return 0;

    let count = 0;
    let cursor = new Date(startDay + "T12:00:00");
    while (workoutDays.has(cursor.toISOString().split("T")[0])) {
      count++;
      cursor = new Date(cursor.getTime() - 86400000);
    }
    return count;
  }, [workouts]);

  const weeklyData: DayData[] = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const offset = 6 - i;
      const dateStr = getDateString(offset);
      const d = new Date(dateStr + "T12:00:00");
      const dayWorkouts = workouts.filter(
        (w) => w.createdAt.split("T")[0] === dateStr
      );
      const calories = dayWorkouts.reduce((s, w) => s + w.caloriesBurned, 0);
      const minutes = dayWorkouts.reduce((s, w) => s + w.duration, 0);

      const catCals: Partial<Record<WorkoutCategory, number>> = {};
      for (const w of dayWorkouts) {
        catCals[w.category] = (catCals[w.category] ?? 0) + w.caloriesBurned;
      }
      const dominantCategory: WorkoutCategory =
        (Object.entries(catCals).sort(
          ([, a], [, b]) => (b ?? 0) - (a ?? 0)
        )[0]?.[0] as WorkoutCategory) ?? "Other";

      return {
        dayLabel: d
          .toLocaleDateString("en-US", { weekday: "short" })
          .slice(0, 3),
        calories,
        minutes,
        dominantCategory,
        isToday: offset === 0,
      };
    });
  }, [workouts]);

  return (
    <WorkoutsContext.Provider
      value={{
        workouts,
        todayWorkouts,
        addWorkout,
        deleteWorkout,
        isLoading,
        streak,
        weeklyData,
        todayCalories,
      }}
    >
      {children}
    </WorkoutsContext.Provider>
  );
}

export function useWorkouts() {
  const ctx = useContext(WorkoutsContext);
  if (!ctx) throw new Error("useWorkouts must be used inside WorkoutsProvider");
  return ctx;
}
