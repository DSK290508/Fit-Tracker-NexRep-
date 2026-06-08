export type WorkoutCategory =
  | "Cardio"
  | "Strength"
  | "Flexibility"
  | "Sport"
  | "Other";

export interface Workout {
  id: string;
  activityName: string;
  duration: number;
  caloriesBurned: number;
  category: WorkoutCategory;
  createdAt: string;
}

export interface DayData {
  dayLabel: string;
  calories: number;
  minutes: number;
  dominantCategory: WorkoutCategory;
  isToday: boolean;
}
