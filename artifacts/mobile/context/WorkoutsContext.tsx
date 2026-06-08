import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { Workout } from "@/types/workout";

const STORAGE_KEY = "@fitness_tracker_workouts";

interface WorkoutsContextValue {
  workouts: Workout[];
  todayWorkouts: Workout[];
  addWorkout: (
    data: Omit<Workout, "id" | "createdAt">
  ) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  isLoading: boolean;
}

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

export function WorkoutsProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setWorkouts(JSON.parse(raw));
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

  const todayWorkouts = workouts.filter(
    (w) => w.createdAt.split("T")[0] === getTodayString()
  );

  return (
    <WorkoutsContext.Provider
      value={{ workouts, todayWorkouts, addWorkout, deleteWorkout, isLoading }}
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
