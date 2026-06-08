import { WorkoutCategory } from "@/types/workout";

export const CATEGORIES: WorkoutCategory[] = [
  "Cardio",
  "Strength",
  "Flexibility",
  "Sport",
  "Other",
];

export const CATEGORY_COLORS: Record<WorkoutCategory, string> = {
  Cardio: "#FF6B6B",
  Strength: "#4ECDC4",
  Flexibility: "#A8E6CF",
  Sport: "#FFD93D",
  Other: "#888888",
};

export interface Preset {
  label: string;
  activityName: string;
  duration: number;
  caloriesBurned: number;
  category: WorkoutCategory;
}

export const PRESETS: Preset[] = [
  {
    label: "Run 5K",
    activityName: "Running",
    duration: 30,
    caloriesBurned: 350,
    category: "Cardio",
  },
  {
    label: "Lifting",
    activityName: "Weight Training",
    duration: 60,
    caloriesBurned: 400,
    category: "Strength",
  },
  {
    label: "Yoga",
    activityName: "Yoga",
    duration: 45,
    caloriesBurned: 200,
    category: "Flexibility",
  },
  {
    label: "Cycling",
    activityName: "Cycling",
    duration: 40,
    caloriesBurned: 320,
    category: "Cardio",
  },
  {
    label: "HIIT",
    activityName: "HIIT",
    duration: 25,
    caloriesBurned: 300,
    category: "Cardio",
  },
];
