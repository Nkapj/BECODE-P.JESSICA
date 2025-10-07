export type WorkoutType = 'gym' | 'rest' | 'cardio';

export interface DailyData {
  date: string; // Format: YYYY-MM-DD
  steps: number;
  workoutType: WorkoutType[]; // ✅ Reste en tableau
  protein: number;
  weight?: number; // Only on Sundays
  comment?: string;
}

export interface MonthlyStats {
  totalWorkouts: number;
  totalSteps: number;
  avgProtein: number;
  avgSteps: number;
  successDays: number;
  restDays: number;
}

export interface UserSettings {
  startDate: string; // format: "2025-08-01"
}

export const WORKOUT_LABELS: Record<WorkoutType, string> = {
  gym: 'Salle de gym',
  rest: 'Repos',
  cardio: 'Cardio'
} as const;

export const WORKOUT_STATUS = {
  gym: 'success',
  rest: 'rest',
  cardio: 'cardio' // ✅ Ajoute cardio ici aussi
} as const;