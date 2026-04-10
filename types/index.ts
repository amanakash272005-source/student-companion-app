export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt?: Date;
  dueDate?: Date;
  priority?: "low" | "medium" | "high";
}

export interface Subject {
  id: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
  color?: string;
}

export interface Note {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
}

export interface ScheduleItem {
  id: string;
  subject: string;
  day:
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday";
  startTime: string;
  endTime: string;
  location?: string;
  color?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export type ThemeType = "light" | "dark" | "system";
