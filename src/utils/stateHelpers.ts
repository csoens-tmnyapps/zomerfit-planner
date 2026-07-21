// State Helper Functions for ZomerFit Planner

import {
  AppState,
  Week,
  Day,
  DayItem,
  ExerciseBox,
} from '../types';
import {
  parseISO,
  toISO,
  startOfWeek,
  weekDays,
  makeId,
} from './helpers';
import { boxes, boxById } from './constants';

// ============================================
// State Getters (Memoized)
// ============================================

let memoizedState: AppState | null = null;
let memoizedWeek: Week | null = null;
let memoizedDay: Day | null = null;

export function setMemoizedState(state: AppState): void {
  memoizedState = state;
  memoizedWeek = null;
  memoizedDay = null;
}

export function getActiveWeek(state: AppState): Week {
  if (memoizedWeek && memoizedState === state) {
    return memoizedWeek;
  }
  const week = state.weeks.find((w) => w.id === state.activeWeekId) || state.weeks[0];
  memoizedWeek = week;
  return week;
}

export function getSelectedDay(state: AppState): Day {
  if (memoizedDay && memoizedState === state) {
    return memoizedDay;
  }
  const week = getActiveWeek(state);
  const day = week.days[state.selectedDateISO];
  memoizedDay = day || { items: [], note: '' };
  return memoizedDay;
}

// ============================================
// Item Management
// ============================================

export function countItems(day: Day, key: keyof DayItem): number {
  return day.items.filter((item) => item[key]).length;
}

export function uniqueExercisesForDay(
  day: Day,
  boxId: string,
  key: keyof DayItem
): Set<string> {
  return new Set(
    day.items
      .filter((item) => item.boxId === boxId && item[key])
      .map((item) => item.exercise)
  );
}

export function qualifyingSessions(week: Week, box: ExerciseBox, key: keyof DayItem): number {
  return weekDays(week).filter((iso) => {
    const day = week.days[iso];
    const unique = uniqueExercisesForDay(day, box.id, key);
    if (box.target.all) {
      return box.exercises.every((exercise) => unique.has(exercise));
    }
    return unique.size >= (box.target.minimum || 0);
  }).length;
}

export function plannedSessions(week: Week, box: ExerciseBox): number {
  return weekDays(week).filter((iso) =>
    week.days[iso].items.some((item) => item.boxId === box.id && item.planned)
  ).length;
}

export function upsertExercise(
  day: Day,
  boxId: string,
  exercise: string,
  updates: Partial<DayItem>
): void {
  const existing = day.items.find((item) => item.boxId === boxId && item.exercise === exercise);
  if (existing) {
    existing.planned = Boolean(existing.planned || updates.planned);
    existing.done = Boolean(existing.done || updates.done);
    if (updates.done && !existing.doneAt) {
      existing.doneAt = new Date().toISOString();
    }
    return;
  }
  day.items.push({
    id: makeId(),
    boxId,
    exercise,
    planned: Boolean(updates.planned),
    done: Boolean(updates.done),
    createdAt: new Date().toISOString(),
    doneAt: updates.done ? new Date().toISOString() : null,
  });
}

// ============================================
// Week/Day Management
// ============================================

export function weekTotals(week: Week): { planned: number; done: number } {
  return weekDays(week).reduce(
    (total, iso) => {
      const day = week.days[iso];
      total.planned += countItems(day, 'planned');
      total.done += countItems(day, 'done');
      return total;
    },
    { planned: 0, done: 0 }
  );
}

export function addWeekFromDate(state: AppState, date: Date): AppState {
  const startISO = toISO(startOfWeek(date));
  const newState = { ...state };
  
  if (!newState.weeks.some((week) => week.id === startISO)) {
    const newWeek = {
      id: startISO,
      startISO,
      createdAt: new Date().toISOString(),
      days: {},
    };
    weekDays(newWeek).forEach((iso) => {
      newWeek.days[iso] = { items: [], note: '' };
    });
    newState.weeks.push(newWeek);
    newState.weeks.sort((a, b) => a.startISO.localeCompare(b.startISO));
  }
  newState.activeWeekId = startISO;
  newState.selectedDateISO = startISO;
  
  return newState;
}

export function setActiveWeek(state: AppState, weekId: string): AppState {
  const newState = { ...state };
  const week = newState.weeks.find((w) => w.id === weekId);
  if (week) {
    newState.activeWeekId = weekId;
    newState.selectedDateISO = week.startISO;
  }
  return newState;
}

export function setSelectedDay(state: AppState, dateISO: string): AppState {
  return { ...state, selectedDateISO: dateISO };
}

// ============================================
// Smart Planning
// ============================================

export function pickSessionExercises(box: ExerciseBox, occurrence: number): string[] {
  if (box.target.all) {
    return [...box.exercises];
  }
  const amount = box.target.minimum || 3;
  return Array.from({ length: amount }, (_, index) => {
    const exerciseIndex = (occurrence * amount + index) % box.exercises.length;
    return box.exercises[exerciseIndex];
  });
}

export function applySmartPlan(state: AppState): AppState {
  const newState = { ...state };
  const week = getActiveWeek(newState);
  const pattern = [
    { day: 0, boxes: ['buik', 'benen', 'vormspanning'] },
    { day: 1, boxes: ['lenigheid'] },
    { day: 2, boxes: ['armen', 'rug', 'handstand'] },
    { day: 3, boxes: ['buik', 'benen', 'lenigheid'] },
    { day: 4, boxes: ['armen', 'rug'] },
  ];
  const occurrences: Record<string, number> = {};
  
  pattern.forEach((entry) => {
    const iso = weekDays(week)[entry.day];
    const day = week.days[iso];
    entry.boxes.forEach((boxId) => {
      const box = boxById[boxId];
      if (!box) return;
      const occurrence = occurrences[boxId] || 0;
      pickSessionExercises(box, occurrence).forEach((exercise) => {
        upsertExercise(day, boxId, exercise, { planned: true, done: false });
      });
      occurrences[boxId] = occurrence + 1;
    });
  });
  
  return newState;
}

export function clearWeek(state: AppState): AppState {
  const newState = { ...state };
  const week = getActiveWeek(newState);
  weekDays(week).forEach((iso) => {
    week.days[iso] = { items: [], note: '' };
  });
  return newState;
}

export function clearDay(state: AppState): AppState {
  const newState = { ...state };
  const day = getSelectedDay(newState);
  day.items = [];
  day.note = '';
  return newState;
}

export function markDayDone(state: AppState): AppState {
  const newState = { ...state };
  const day = getSelectedDay(newState);
  if (!day.items.length) return newState;
  
  day.items.forEach((item) => {
    item.done = true;
    item.doneAt = item.doneAt || new Date().toISOString();
  });
  return newState;
}

// ============================================
// Training Movement
// ============================================

export function mergeMovedItems(targetDay: Day, movedItems: DayItem[]): void {
  movedItems.forEach((movedItem) => {
    const existing = targetDay.items.find(
      (item) => item.boxId === movedItem.boxId && item.exercise === movedItem.exercise
    );
    if (existing) {
      existing.planned = Boolean(existing.planned || movedItem.planned);
      existing.done = Boolean(existing.done || movedItem.done);
      existing.doneAt = existing.doneAt || movedItem.doneAt || null;
      return;
    }
    targetDay.items.push({ ...movedItem });
  });
}

export function moveTraining(
  state: AppState,
  payload: { type: string; itemId?: string; boxId?: string; fromDate: string },
  targetDateISO: string
): AppState {
  const newState = { ...state };
  const week = getActiveWeek(newState);
  const sourceDay = week.days[payload.fromDate];
  const targetDay = week.days[targetDateISO];
  
  if (!sourceDay || !targetDay) return newState;
  if (payload.fromDate === targetDateISO) return newState;

  let movedItems: DayItem[] = [];
  
  if (payload.type === 'group' && payload.boxId) {
    movedItems = sourceDay.items.filter((item) => item.boxId === payload.boxId);
    sourceDay.items = sourceDay.items.filter((item) => item.boxId !== payload.boxId);
  }

  if (payload.type === 'item' && payload.itemId) {
    const itemIndex = sourceDay.items.findIndex((item) => item.id === payload.itemId);
    if (itemIndex !== -1) {
      movedItems = sourceDay.items.splice(itemIndex, 1);
    }
  }

  if (!movedItems.length) return newState;

  mergeMovedItems(targetDay, movedItems);
  newState.selectedDateISO = targetDateISO;
  
  return newState;
}

// ============================================
// Requirement Helpers
// ============================================

export function shortBoxTitle(box: ExerciseBox): string {
  return box.title
    .replace(/oefeningen$/i, '')
    .replace(/scholing$/i, '')
    .trim();
}

export function dayRequirementTags(day: Day): string {
  return boxes.map((box) => {
    const planned = uniqueExercisesForDay(day, box.id, 'planned').size;
    const done = uniqueExercisesForDay(day, box.id, 'done').size;
    if (!planned && !done) return '';

    const visibleCount = planned && done
      ? `${planned}/${done}`
      : planned
        ? `${planned} gepland`
        : `${done} gedaan`;
    return `
      <span class="day-requirement-chip" style="--box-color: ${box.color};" title="${box.title}: ${planned} gepland, ${done} gedaan">
        ${shortBoxTitle(box)} ${visibleCount}
      </span>
    `;
  }).join('');
}

export function getWeekScore(week: Week): { complete: number; total: number } {
  let complete = 0;
  boxes.forEach((box) => {
    const done = qualifyingSessions(week, box, 'done');
    if (done >= box.target.sessions) {
      complete += 1;
    }
  });
  return { complete, total: boxes.length };
}

export function getGaps(week: Week): Array<{ box: ExerciseBox; missing: number }> {
  return boxes
    .map((box) => ({
      box,
      missing: Math.max(0, box.target.sessions - qualifyingSessions(week, box, 'done')),
    }))
    .filter((item) => item.missing > 0);
}
