// Core Types for ZomerFit Planner

export interface ExerciseBox {
  id: string;
  title: string;
  color: string;
  target: {
    sessions: number;
    minimum?: number;
    all?: boolean;
    label: string;
  };
  exercises: string[];
}

export interface DayItem {
  id: string;
  boxId: string;
  exercise: string;
  planned: boolean;
  done: boolean;
  createdAt: string;
  doneAt: string | null;
}

export interface Day {
  items: DayItem[];
  note: string;
}

export interface Week {
  id: string;
  startISO: string;
  createdAt: string;
  days: Record<string, Day>;
}

export interface AppState {
  weeks: Week[];
  activeWeekId: string;
  selectedDateISO: string;
}

export interface User {
  id: string;
  provider: string;
  username: string;
  normalizedUsername: string;
  email?: string;
  normalizedEmail?: string;
  displayName?: string;
  emailVerified?: boolean;
  salt?: string;
  passwordHash?: string;
  createdAt: string;
}

export interface AuthState {
  users: User[];
}

export interface Session {
  userId: string;
}

export type AuthMode = 'login' | 'register';

export type MobileView = 'planning' | 'exercises';

export interface TrainingPayload {
  type: 'item' | 'group';
  itemId?: string;
  boxId?: string;
  fromDate: string;
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface RegistrationPending {
  username: string;
  normalizedUsername: string;
  email: string;
  normalizedEmail: string;
  code?: string;
  expiresAt: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ExportData {
  exportedAt: string;
  source: string;
  account?: {
    username: string;
    provider: string;
  };
  state: AppState;
}
