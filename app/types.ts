export type Priority = "red" | "blue" | "purple" | null;
export type Section = "today" | "tomorrow" | "upcoming";

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  time?: string; // "HH:MM" 24h
  priority: Priority;
  section: Section;
  date?: string; // "YYYY-MM-DD" for upcoming tasks
}
