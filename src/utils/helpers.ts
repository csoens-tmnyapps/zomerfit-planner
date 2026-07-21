// Helper functions for ZomerFit Planner

import DOMPurify from 'dompurify';
import { Day, Week, AppState, DayItem, ExerciseBox } from '../types';

// ============================================
// DOM & String Helpers
// ============================================

export function escapeHtml(value: string): string {
  return DOMPurify.sanitize(value, { ALLOWED_TAGS: [] });
}

export function buttonLabel(icon: string, label: string): string {
  return `<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[icon as keyof typeof icons] || ''}</svg><span>${escapeHtml(label)}</span>`;
}

// ============================================
// Date Helpers
// ============================================

export function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + amount);
  return next;
}

export function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  return start;
}

export function getWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
}

export function weekDays(week: Week): string[] {
  const start = parseISO(week.startISO);
  return Array.from({ length: 7 }, (_, index) => toISO(addDays(start, index)));
}

export function makeId(): string {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// ============================================
// State Helpers
// ============================================

export function createWeek(startISO: string): Week {
  const days: Record<string, Day> = {};
  weekDays({ startISO, id: startISO, createdAt: '', days: {} } as Week).forEach((iso) => {
    days[iso] = { items: [], note: '' };
  });
  return {
    id: startISO,
    startISO,
    createdAt: new Date().toISOString(),
    days,
  };
}

export function normalizeState(raw: AppState | null): AppState {
  const today = new Date();
  const currentWeekISO = toISO(startOfWeek(today));
  const fallback: AppState = {
    weeks: [createWeek(currentWeekISO)],
    activeWeekId: currentWeekISO,
    selectedDateISO: toISO(today),
  };

  if (!raw || !Array.isArray(raw.weeks) || raw.weeks.length === 0) {
    return fallback;
  }

  const weeks = raw.weeks
    .filter((week) => week && week.startISO)
    .map((week) => {
      const startISO = toISO(startOfWeek(parseISO(week.startISO)));
      const next: Week = {
        id: startISO,
        startISO,
        createdAt: week.createdAt || new Date().toISOString(),
        days: {},
      };
      weekDays(next).forEach((iso) => {
        const sourceDay = week.days && week.days[iso] ? week.days[iso] : {};
        next.days[iso] = {
          items: Array.isArray(sourceDay.items) ? sourceDay.items : [],
          note: sourceDay.note || '',
        };
      });
      return next;
    });

  const uniqueWeeks = Array.from(new Map(weeks.map((week) => [week.startISO, week])).values())
    .sort((a, b) => a.startISO.localeCompare(b.startISO));

  if (uniqueWeeks.length === 0) {
    return fallback;
  }

  const activeWeekId = uniqueWeeks.some((week) => week.id === raw.activeWeekId)
    ? raw.activeWeekId
    : uniqueWeeks[0].id;
  const activeWeek = uniqueWeeks.find((week) => week.id === activeWeekId);
  const selectedDateISO = activeWeek && weekDays(activeWeek).includes(raw.selectedDateISO)
    ? raw.selectedDateISO
    : activeWeek!.startISO;

  return { weeks: uniqueWeeks, activeWeekId, selectedDateISO };
}

// ============================================
// Authentication Helpers
// ============================================

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function generateVerificationCode(): string {
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return String(values[0] % 1000000).padStart(6, '0');
  }
  return String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
}

export function makeSalt(): string {
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (window.crypto?.subtle && window.TextEncoder) {
    const bytes = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  // Fallback (not secure, but better than plain text)
  let hash = 2166136261;
  for (let index = 0; index < payload.length; index += 1) {
    hash ^= payload.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

// ============================================
// Icons
// ============================================

export const icons: Record<string, string> = {
  plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  calendar: '<path d="M7 3v4M17 3v4M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  check: '<path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  print: '<path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  spark: '<path d="M13 2 9 10l-7 3 7 3 4 6 3-7 6-2-6-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  chevronLeft: '<path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  chevronRight: '<path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="16 17 21 12 16 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="21" y1="12" x2="9" y2="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};

export function getIconSvg(icon: string, className = 'button-icon'): string {
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true">${icons[icon] || ''}</svg>`;
}

// ============================================
// Debounce Helper
// ============================================

export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// ============================================
// Storage Helpers
// ============================================

export function getAccountStateKey(userId: string): string {
  return `${STORAGE_KEY}:${userId}`;
}

export function getLegacyAccountStateKey(userId: string): string {
  return `${LEGACY_STORAGE_KEY}:${userId}`;
}

// Import from constants
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  AUTH_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  LEGACY_AUTH_STORAGE_KEY,
  LEGACY_SESSION_STORAGE_KEY,
} from './constants';

export {
  STORAGE_KEY,
  AUTH_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  LEGACY_AUTH_STORAGE_KEY,
  LEGACY_SESSION_STORAGE_KEY,
};
