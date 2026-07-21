// Main Application for ZomerFit Planner
// This is the entry point that orchestrates all components

import {
  AppState,
  User,
  AuthState,
  MobileView,
  AuthMode,
  TrainingPayload,
  RegistrationPending,
} from './types';
import {
  boxes,
  boxById,
  dateFormatter,
  shortDateFormatter,
  dayFormatter,
  fullDayFormatter,
  APP_NAME,
} from './utils/constants';
import {
  escapeHtml,
  buttonLabel,
  debounce,
  parseISO,
  toISO,
  addDays,
  startOfWeek,
  weekDays,
  makeId,
  normalizeUsername,
  normalizeEmail,
  isValidEmail,
  generateVerificationCode,
  makeSalt,
  hashPassword,
  getIconSvg,
  STORAGE_KEY,
  AUTH_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  LEGACY_AUTH_STORAGE_KEY,
  LEGACY_SESSION_STORAGE_KEY,
} from './utils/helpers';
import { registerServiceWorker, setupPWAInstallPrompt } from './utils/pwa';
import {
  setBackendAvailable,
  isBackendAvailable,
  checkSession,
  login,
  requestVerificationCode,
  register,
  logout,
  loadServerState,
  persistServerStateSoon,
  persistServerStateNow,
  cancelPendingSync,
} from './services/api';
import {
  setMemoizedState,
  getActiveWeek,
  getSelectedDay,
  countItems,
  uniqueExercisesForDay,
  qualifyingSessions,
  plannedSessions,
  weekTotals,
  upsertExercise,
  addWeekFromDate,
  setActiveWeek,
  setSelectedDay,
  pickSessionExercises,
  applySmartPlan,
  clearWeek,
  clearDay,
  markDayDone,
  mergeMovedItems,
  moveTraining,
  shortBoxTitle,
  dayRequirementTags,
  getWeekScore,
  getGaps,
} from './utils/stateHelpers';

// ============================================
// DOM Elements
// ============================================

const els = {
  authShell: document.getElementById('authShell') as HTMLElement,
  appShell: document.getElementById('appShell') as HTMLElement,
  authTabs: document.querySelectorAll('[data-auth-mode]') as NodeListOf<HTMLElement>,
  loginForm: document.getElementById('loginForm') as HTMLFormElement,
  registerForm: document.getElementById('registerForm') as HTMLFormElement,
  loginUsername: document.getElementById('loginUsername') as HTMLInputElement,
  loginPassword: document.getElementById('loginPassword') as HTMLInputElement,
  registerUsername: document.getElementById('registerUsername') as HTMLInputElement,
  registerEmail: document.getElementById('registerEmail') as HTMLInputElement,
  registerPassword: document.getElementById('registerPassword') as HTMLInputElement,
  registerPasswordConfirm: document.getElementById('registerPasswordConfirm') as HTMLInputElement,
  registrationStepDetails: document.getElementById('registrationStepDetails') as HTMLElement,
  registrationStepCode: document.getElementById('registrationStepCode') as HTMLElement,
  registerHelp: document.getElementById('registerHelp') as HTMLElement,
  registerVerificationStep: document.getElementById('registerVerificationStep') as HTMLElement,
  registerCode: document.getElementById('registerCode') as HTMLInputElement,
  sendRegisterCode: document.getElementById('sendRegisterCode') as HTMLButtonElement,
  mailPreview: document.getElementById('mailPreview') as HTMLElement,
  mailPreviewCode: document.getElementById('mailPreviewCode') as HTMLElement,
  authMessage: document.getElementById('authMessage') as HTMLElement,
  currentUserLabel: document.getElementById('currentUserLabel') as HTMLElement,
  logoutButton: document.getElementById('logoutButton') as HTMLButtonElement,
  mobileViewTabs: document.querySelectorAll('[data-mobile-view]') as NodeListOf<HTMLElement>,
  mobilePanels: document.querySelectorAll('[data-mobile-panel]') as NodeListOf<HTMLElement>,
  weekDate: document.getElementById('weekDate') as HTMLInputElement,
  addWeek: document.getElementById('addWeek') as HTMLButtonElement,
  addCurrentWeek: document.getElementById('addCurrentWeek') as HTMLButtonElement,
  addNextWeek: document.getElementById('addNextWeek') as HTMLButtonElement,
  weekList: document.getElementById('weekList') as HTMLElement,
  weekScore: document.getElementById('weekScore') as HTMLElement,
  requirementSummary: document.getElementById('requirementSummary') as HTMLElement,
  gapList: document.getElementById('gapList') as HTMLElement,
  smartPlan: document.getElementById('smartPlan') as HTMLButtonElement,
  clearWeek: document.getElementById('clearWeek') as HTMLButtonElement,
  printWeek: document.getElementById('printWeek') as HTMLButtonElement,
  exportDataBtn: document.getElementById('exportData') as HTMLButtonElement,
  weekLabel: document.getElementById('weekLabel') as HTMLElement,
  weekRange: document.getElementById('weekRange') as HTMLElement,
  plannedTotal: document.getElementById('plannedTotal') as HTMLElement,
  doneTotal: document.getElementById('doneTotal') as HTMLElement,
  dayTabs: document.getElementById('dayTabs') as HTMLElement,
  selectedDayLabel: document.getElementById('selectedDayLabel') as HTMLElement,
  selectedDateLabel: document.getElementById('selectedDateLabel') as HTMLElement,
  selectedDayChip: document.getElementById('selectedDayChip') as HTMLElement,
  markDayDone: document.getElementById('markDayDone') as HTMLButtonElement,
  clearDay: document.getElementById('clearDay') as HTMLButtonElement,
  dayItems: document.getElementById('dayItems') as HTMLElement,
  dayNote: document.getElementById('dayNote') as HTMLTextAreaElement,
  exerciseBoxes: document.getElementById('exerciseBoxes') as HTMLElement,
  toast: document.getElementById('toast') as HTMLElement,
};

// ============================================
// Application State
// ============================================

let auth: AuthState = loadAuth();
let authMode: AuthMode = 'login';
let currentUser: User | null = null;
let state: AppState = { weeks: [], activeWeekId: '', selectedDateISO: '' };
let toastTimer: ReturnType<typeof setTimeout> | null = null;
let pendingRegistration: RegistrationPending | null = null;
let draggedTraining: TrainingPayload | null = null;
let pointerTraining: { payload: TrainingPayload; startX: number; startY: number; active: boolean } | null = null;
let mobileView: MobileView = 'planning';
let lastSaved = Date.now();
let isSaving = false;

// ============================================
// Utility Functions
// ============================================

function setAuthMessage(message: string, tone: 'success' | 'error' = 'error'): void {
  els.authMessage.textContent = message;
  els.authMessage.style.color = tone === 'success' ? 'var(--teal)' : 'var(--rose)';
}

function showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  if (toastTimer) clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.className = `toast ${type}`;
  els.toast.classList.add('is-visible');
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2400);
}

function setMobileView(view: MobileView): void {
  mobileView = view;
  renderMobileView();
}

function renderMobileView(): void {
  els.mobileViewTabs.forEach((button) => {
    const isActive = button.dataset.mobileView === mobileView;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });

  els.mobilePanels.forEach((panel) => {
    panel.classList.toggle('is-mobile-hidden', panel.dataset.mobilePanel !== mobileView);
  });
}

// ============================================
// State Management
// ============================================

function updateState(newState: AppState): void {
  state = newState;
  setMemoizedState(newState);
  
  if (currentUser && isBackendAvailable()) {
    saveState(currentUser.id, newState);
    persistServerStateSoon(newState);
  } else if (currentUser) {
    saveState(currentUser.id, newState);
  }
  
  lastSaved = Date.now();
  render();
}

function getTrainingPayloadFromElement(element: Element): TrainingPayload | null {
  const itemRow = element.closest('.item-row[data-item-id]');
  const group = itemRow ? null : element.closest('.day-group[data-box-id]');
  
  if (itemRow) {
    return {
      type: 'item',
      itemId: itemRow.dataset.itemId || '',
      fromDate: itemRow.dataset.fromDate || '',
    };
  }
  if (group) {
    return {
      type: 'group',
      boxId: group.dataset.boxId || '',
      fromDate: group.dataset.fromDate || '',
    };
  }
  return null;
}

function clearDropTargets(): void {
  document.querySelectorAll('.day-tab.is-drop-target').forEach((tab) => {
    tab.classList.remove('is-drop-target');
  });
}

function highlightDropTargetAt(x: number, y: number): HTMLElement | null {
  clearDropTargets();
  const target = document.elementFromPoint(x, y)?.closest('[data-drop-date]');
  if (target) {
    target.classList.add('is-drop-target');
  }
  return target as HTMLElement | null;
}

// ============================================
// Render Functions
// ============================================

function renderAuth(): void {
  els.authShell.hidden = Boolean(currentUser);
  els.appShell.hidden = !currentUser;
  els.loginForm.hidden = authMode !== 'login';
  els.registerForm.hidden = authMode !== 'register';
  
  els.authTabs.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.authMode === authMode);
  });
}

function renderCurrentUser(): void {
  if (!currentUser) return;
  els.currentUserLabel.textContent = currentUser.displayName || currentUser.username;
}

function renderButtons(): void {
  els.addWeek.innerHTML = buttonLabel('plus', 'Week');
  els.printWeek.innerHTML = buttonLabel('print', 'Print');
  els.exportDataBtn.innerHTML = buttonLabel('download', 'Export');
  els.smartPlan.innerHTML = buttonLabel('spark', 'Weekvoorstel');
  els.clearWeek.innerHTML = buttonLabel('trash', 'Week leegmaken');
  els.markDayDone.innerHTML = buttonLabel('check', 'Alles gedaan');
  els.clearDay.innerHTML = buttonLabel('trash', 'Dag leeg');
}

function renderWeekList(): void {
  const activeWeek = getActiveWeek(state);
  const start = parseISO(activeWeek.startISO);
  const end = addDays(start, 6);
  const totals = weekTotals(activeWeek);
  
  els.weekList.innerHTML = state.weeks
    .map((week) => {
      const weekStart = parseISO(week.startISO);
      const weekEnd = addDays(weekStart, 6);
      const weekTotalsResult = weekTotals(week);
      return `
        <button class="week-button ${week.id === state.activeWeekId ? 'is-active' : ''}" type="button" data-week-id="${week.id}">
          <span>
            <strong>Week ${getWeekNumber(weekStart)}</strong>
            <span>${escapeHtml(shortDateFormatter.format(weekStart))} tot ${escapeHtml(shortDateFormatter.format(weekEnd))}</span>
          </span>
          <span class="mini-chip">${weekTotalsResult.done} gedaan</span>
        </button>
      `;
    })
    .join('');
}

function getWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
}

function renderRequirements(): void {
  const week = getActiveWeek(state);
  const score = getWeekScore(week);
  const gaps = getGaps(week);

  els.weekScore.textContent = `${score.complete}/${score.total}`;

  const rows = boxes
    .map((box) => {
      const planned = plannedSessions(week, box);
      const done = qualifyingSessions(week, box, 'done');
      const isComplete = done >= box.target.sessions;
      const percent = Math.min(100, Math.round((done / box.target.sessions) * 100));
      return `
        <div class="requirement-row" style="--meter-color: ${box.color}; --meter-width: ${percent}%;">
          <div class="requirement-title">
            <strong>${escapeHtml(box.title)}</strong>
            <span class="status-chip ${isComplete ? 'done' : ''}">${done}/${box.target.sessions}</span>
            <span>${escapeHtml(box.target.label)}</span>
          </div>
          <div class="requirement-numbers">
            <span>Planning ${Math.min(planned, box.target.sessions)}/${box.target.sessions}</span>
            <span>Gedaan ${Math.min(done, box.target.sessions)}/${box.target.sessions}</span>
          </div>
          <div class="meter"><span></span></div>
        </div>
      `;
    })
    .join('');

  els.requirementSummary.innerHTML = rows;
  els.gapList.innerHTML = gaps.length
    ? gaps
        .map(({ box, missing }) => `<div class="gap-item">Nog ${missing}x ${escapeHtml(box.title)} uitvoeren</div>`)
        .join('')
    : '<div class="gap-item complete">Alle vereisten zijn uitgevoerd</div>';
}

function renderWeekHeader(): void {
  const week = getActiveWeek(state);
  const start = parseISO(week.startISO);
  const end = addDays(start, 6);
  const totals = weekTotals(week);
  
  els.weekLabel.textContent = `Week ${getWeekNumber(start)}`;
  els.weekRange.textContent = `${dateFormatter.format(start)} tot ${dateFormatter.format(end)}`;
  els.plannedTotal.textContent = `${totals.planned} gepland`;
  els.doneTotal.textContent = `${totals.done} gedaan`;
}

function renderDayTabs(): void {
  const week = getActiveWeek(state);
  const todayISO = toISO(new Date());
  
  els.dayTabs.innerHTML = weekDays(week)
    .map((iso) => {
      const date = parseISO(iso);
      const day = week.days[iso];
      const requirementTags = dayRequirementTags(day);
      return `
        <button
          class="day-tab ${iso === state.selectedDateISO ? 'is-active' : ''} ${iso === todayISO ? 'is-today' : ''}"
          type="button"
          data-date="${iso}"
          data-drop-date="${iso}"
        >
          <strong>${escapeHtml(dayFormatter.format(date))}</strong>
          <span>${escapeHtml(shortDateFormatter.format(date))}</span>
          <span>${countItems(day, 'planned')} gepland, ${countItems(day, 'done')} gedaan</span>
          <span class="day-requirement-tags">${requirementTags}</span>
        </button>
      `;
    })
    .join('');
}

function renderItem(item: DayItem): string {
  const box = boxById[item.boxId];
  if (!box) return '';
  
  return `
    <article
      class="item-row ${item.done ? 'is-done' : ''}"
      data-item-id="${item.id}"
      data-drag-type="item"
      data-from-date="${state.selectedDateISO}"
      draggable="true"
      title="Sleep naar een andere dag"
    >
      <label class="item-check" aria-label="Gedaan">
        <input type="checkbox" data-action="toggle-done" ${item.done ? 'checked' : ''}>
      </label>
      <div class="item-copy">
        <strong>${escapeHtml(item.exercise)}</strong>
        <div class="item-meta">
          <span class="status-chip" style="border-color: ${box.color};">${escapeHtml(box.title)}</span>
          ${item.planned ? '<span class="status-chip planned">Gepland</span>' : '<span class="status-chip extra">Extra</span>'}
          ${item.done ? '<span class="status-chip done">Gedaan</span>' : ''}
        </div>
      </div>
      <div class="item-actions">
        <button class="icon-button" type="button" data-action="toggle-planned" aria-label="Planning wisselen">${getIconSvg('calendar')}</button>
        <button class="icon-button" type="button" data-action="remove" aria-label="Verwijderen">${getIconSvg('trash')}</button>
      </div>
    </article>
  `;
}

function renderDayItems(): void {
  const day = getSelectedDay(state);
  const selectedDate = parseISO(state.selectedDateISO);
  
  els.selectedDayLabel.textContent = 'Geselecteerde dag';
  els.selectedDateLabel.textContent = fullDayFormatter.format(selectedDate);
  els.selectedDayChip.textContent = shortDateFormatter.format(selectedDate);
  els.dayNote.value = day.note || '';

  if (!day.items.length) {
    els.dayItems.innerHTML = '<div class="empty-state">Nog geen planning of registratie voor deze dag</div>';
    return;
  }

  const groups = boxes
    .map((box) => ({
      box,
      items: day.items.filter((item) => item.boxId === box.id),
    }))
    .filter((group) => group.items.length > 0);

  els.dayItems.innerHTML = groups
    .map(({ box, items }) => {
      const done = items.filter((item) => item.done).length;
      return `
        <section
          class="day-group"
          style="--box-color: ${box.color};"
          draggable="true"
          data-drag-type="group"
          data-box-id="${box.id}"
          data-from-date="${state.selectedDateISO}"
          title="Sleep naar een andere dag"
        >
          <div class="day-group-title">
            <strong>${escapeHtml(box.title)}</strong>
            <span>${done}/${items.length} gedaan</span>
          </div>
          ${items.map((item) => renderItem(item)).join('')}
        </section>
      `;
    })
    .join('');
}

function renderExerciseBoxes(): void {
  // Track selected exercises per box
  const selectedByBox: Record<string, Set<string>> = {};
  const searchByBox: Record<string, string> = {};

  els.exerciseBoxes.innerHTML = boxes
    .map((box) => {
      const term = searchByBox[box.id] || '';
      const selected = selectedByBox[box.id] || new Set();
      const filtered = box.exercises.filter((exercise) => 
        exercise.toLowerCase().includes(term.toLowerCase())
      );
      
      return `
        <section class="exercise-box" style="--box-color: ${box.color};">
          <div class="box-topline">
            <h3>${escapeHtml(box.title)}</h3>
            <span>${escapeHtml(box.target.label)}</span>
          </div>
          <input class="box-search" type="search" value="${escapeHtml(term)}" data-search="${box.id}" aria-label="Zoeken in ${escapeHtml(box.title)}" placeholder="Zoeken">
          <div class="listbox" role="listbox" aria-label="${escapeHtml(box.title)}" aria-multiselectable="true">
            ${filtered.length 
              ? filtered
                  .map((exercise) => `
                    <button
                      class="list-option ${selected.has(exercise) ? 'is-selected' : ''}"
                      type="button"
                      role="option"
                      aria-selected="${selected.has(exercise)}"
                      data-option="${box.id}"
                      data-exercise="${escapeHtml(exercise)}"
                    >${escapeHtml(exercise)}</button>
                  `)
                  .join('')
              : '<span class="listbox-empty">Geen resultaat</span>'}
          </div>
          <div class="box-actions">
            <button class="soft-button" type="button" data-box-action="minimum" data-box-id="${box.id}">${buttonLabel('spark', 'Sessie')}</button>
            <button class="primary-button" type="button" data-box-action="planned" data-box-id="${box.id}">${buttonLabel('calendar', 'Plan')}</button>
            <button class="soft-button" type="button" data-box-action="done" data-box-id="${box.id}">${buttonLabel('check', 'Gedaan')}</button>
          </div>
        </section>
      `;
    })
    .join('');
}

function render(): void {
  renderAuth();
  if (!currentUser) return;
  
  renderCurrentUser();
  renderButtons();
  renderWeekList();
  renderRequirements();
  renderWeekHeader();
  renderDayTabs();
  renderDayItems();
  renderExerciseBoxes();
  renderMobileView();
}

// ============================================
// Action Handlers
// ============================================

function setRegistrationCodeStep(isVisible: boolean): void {
  els.registerVerificationStep.hidden = !isVisible;
  els.registerCode.required = isVisible;
  els.registrationStepDetails.classList.toggle('is-active', !isVisible);
  els.registrationStepDetails.classList.toggle('is-complete', isVisible);
  els.registrationStepCode.classList.toggle('is-active', isVisible);
  els.registerHelp.textContent = isVisible
    ? 'Check je mailbox en vul de code hieronder in om je account te bevestigen.'
    : 'Vul eerst je gegevens in. Daarna sturen we een verificatiecode naar je mailbox voor de volgende stap.';
  els.sendRegisterCode.textContent = isVisible ? 'Nieuwe code sturen' : 'Verificatiecode aanvragen';
  
  if (!isVisible) {
    els.registerCode.value = '';
    els.mailPreview.hidden = true;
    els.mailPreviewCode.textContent = '';
  }
}

function resetRegistrationCodeStep(message = ''): void {
  pendingRegistration = null;
  setRegistrationCodeStep(false);
  if (message) {
    setAuthMessage(message);
  }
}

function resetRegistrationCodeWhenIdentityChanges(): void {
  if (!pendingRegistration) return;

  const normalizedUsername = normalizeUsername(els.registerUsername.value);
  const normalizedEmail = normalizeEmail(els.registerEmail.value);
  if (
    pendingRegistration.normalizedUsername !== normalizedUsername ||
    pendingRegistration.normalizedEmail !== normalizedEmail
  ) {
    resetRegistrationCodeStep('Vraag een nieuwe code aan voor deze username en e-mail.');
  }
}

function validateRegistrationBasics(checkLocalUsers = true): {
  valid: boolean;
  message: string;
  username?: string;
  normalizedUsername?: string;
  email?: string;
  normalizedEmail?: string;
} {
  const username = els.registerUsername.value.trim();
  const normalizedUsername = normalizeUsername(username);
  const email = els.registerEmail.value.trim();
  const normalizedEmail = normalizeEmail(email);
  const password = els.registerPassword.value;
  const confirm = els.registerPasswordConfirm.value;

  if (normalizedUsername.length < 3) {
    return { valid: false, message: 'Gebruik minstens 3 tekens voor je username.' };
  }
  if (!isValidEmail(normalizedEmail)) {
    return { valid: false, message: 'Gebruik een geldig e-mailadres.' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'Gebruik minstens 6 tekens voor je password.' };
  }
  if (password !== confirm) {
    return { valid: false, message: 'De passwords komen niet overeen.' };
  }
  if (checkLocalUsers && auth.users.some((user) => user.normalizedUsername === normalizedUsername)) {
    return { valid: false, message: 'Deze username bestaat al.' };
  }
  if (checkLocalUsers && auth.users.some((user) => user.normalizedEmail === normalizedEmail)) {
    return { valid: false, message: 'Dit e-mailadres is al gebruikt.' };
  }

  return { valid: true, username, normalizedUsername, email, normalizedEmail };
}

async function sendRegistrationCode(): Promise<void> {
  const validation = validateRegistrationBasics(!isBackendAvailable());
  if (!validation.valid) {
    setAuthMessage(validation.message);
    return;
  }

  if (isBackendAvailable()) {
    try {
      const data = await requestVerificationCode(validation.username!, validation.email!);
      pendingRegistration = {
        username: validation.username!,
        normalizedUsername: validation.normalizedUsername!,
        email: validation.email!,
        normalizedEmail: validation.normalizedEmail!,
        expiresAt: Date.now() + 10 * 60 * 1000,
      };
      els.mailPreview.hidden = true;
      els.mailPreviewCode.textContent = '';
      setRegistrationCodeStep(true);
      setAuthMessage(
        `${data.message || `Er is een code naar ${validation.email} gestuurd.`} Gebruik die code hieronder.`,
        'success'
      );
      els.registerCode.focus();
    } catch (error) {
      setAuthMessage((error as Error).message);
    }
    return;
  }

  const code = generateVerificationCode();
  pendingRegistration = {
    username: validation.username!,
    normalizedUsername: validation.normalizedUsername!,
    email: validation.email!,
    normalizedEmail: validation.normalizedEmail!,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };

  setRegistrationCodeStep(true);
  els.mailPreview.hidden = false;
  els.mailPreviewCode.textContent = code;
  setAuthMessage(
    `Er is een code naar ${validation.email} gestuurd. Gebruik die code hieronder.`,
    'success'
  );
  els.registerCode.focus();
}

async function registerPasswordAccount(): Promise<void> {
  const validation = validateRegistrationBasics(!isBackendAvailable());
  const enteredCode = els.registerCode.value.trim();
  const password = els.registerPassword.value;

  if (!validation.valid) {
    setAuthMessage(validation.message);
    return;
  }

  if (!pendingRegistration) {
    sendRegistrationCode();
    return;
  }

  if (isBackendAvailable()) {
    if (!enteredCode) {
      setAuthMessage('Vul de verificatiecode uit je mailbox in.');
      return;
    }

    try {
      const data = await register(
        validation.username!,
        validation.email!,
        password,
        enteredCode
      );
      els.registerForm.reset();
      resetRegistrationCodeStep();
      currentUser = data.user;
      state = await loadServerState();
      setAuthMessage('');
      setMemoizedState(state);
      render();
      showToast(data.message || 'Je account is aangemaakt.');
    } catch (error) {
      setAuthMessage((error as Error).message);
    }
    return;
  }

  if (Date.now() > pendingRegistration.expiresAt) {
    setAuthMessage('De verificatiecode is verlopen. Vraag een nieuwe code aan.');
    resetRegistrationCodeStep();
    return;
  }
  if (
    pendingRegistration.normalizedUsername !== validation.normalizedUsername ||
    pendingRegistration.normalizedEmail !== validation.normalizedEmail
  ) {
    setAuthMessage('Vraag een nieuwe code aan voor deze username en e-mail.');
    return;
  }
  if (enteredCode !== pendingRegistration.code) {
    setAuthMessage('De verificatiecode klopt niet.');
    return;
  }

  const importLegacy = auth.users.length === 0 && Boolean(localStorage.getItem(LEGACY_STORAGE_KEY));
  const salt = makeSalt();
  const user: User = {
    id: `password-${makeId()}`,
    provider: 'password',
    username: validation.username!,
    normalizedUsername: validation.normalizedUsername!,
    email: validation.email,
    normalizedEmail: validation.normalizedEmail,
    displayName: validation.username,
    emailVerified: true,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };
  auth.users.push(user);
  saveAuth(auth);
  initializeUserState(user.id, importLegacy);
  els.registerForm.reset();
  resetRegistrationCodeStep();
  currentUser = user;
  state = loadState(user.id);
  setMemoizedState(state);
  render();
  showToast('Je account is aangemaakt.');
}

async function loginPasswordAccount(): Promise<void> {
  const normalizedUsername = normalizeUsername(els.loginUsername.value);
  const password = els.loginPassword.value;

  if (isBackendAvailable()) {
    try {
      const data = await login(els.loginUsername.value, password);
      els.loginForm.reset();
      currentUser = data.user;
      state = await loadServerState();
      setMemoizedState(state);
      setAuthMessage('');
      render();
      showToast('Ingelogd');
    } catch (error) {
      setAuthMessage((error as Error).message);
    }
    return;
  }

  const user = auth.users.find(
    (entry) => entry.provider === 'password' && entry.normalizedUsername === normalizedUsername
  );

  if (!user) {
    setAuthMessage('Geen account gevonden voor deze username.');
    return;
  }

  const passwordHash = await hashPassword(password, user.salt || '');
  if (passwordHash !== user.passwordHash) {
    setAuthMessage('Password is niet juist.');
    return;
  }

  els.loginForm.reset();
  currentUser = user;
  state = loadState(user.id);
  setMemoizedState(state);
  startSession(user);
  render();
  showToast('Ingelogd');
}

async function handleLogout(): Promise<void> {
  if (isBackendAvailable()) {
    try {
      if (currentUser) {
        await persistServerStateNow(state);
      }
      await logout();
    } catch {
      // UI logout should still continue if the network reply is unavailable.
    }
  } else {
    saveState(currentUser!.id, state);
  }
  
  currentUser = null;
  if (!isBackendAvailable()) {
    endSession();
  }
  state = { weeks: [], activeWeekId: '', selectedDateISO: '' };
  setMemoizedState(state);
  render();
  setAuthMessage('Je bent uitgelogd.', 'success');
}

function addSelectedExercises(boxId: string, mode: 'planned' | 'done'): void {
  // This will be implemented in the event listeners
  const box = boxById[boxId];
  if (!box) return;
  
  // Get selected exercises from the UI
  const selectedExercises: string[] = [];
  document.querySelectorAll(`[data-option="${boxId}"].is-selected`)?.forEach((el) => {
    const exercise = (el as HTMLElement).dataset.exercise;
    if (exercise) selectedExercises.push(exercise);
  });
  
  if (!selectedExercises.length) {
    showToast('Selecteer eerst oefeningen in deze box');
    return;
  }
  
  const newState = { ...state };
  const day = getSelectedDay(newState);
  
  selectedExercises.forEach((exercise) => {
    upsertExercise(day, boxId, exercise, {
      planned: mode === 'planned',
      done: mode === 'done',
    });
  });
  
  updateState(newState);
  setMobileView('planning');
  showToast(`${selectedExercises.length} oefening${selectedExercises.length === 1 ? '' : 'en'} toegevoegd aan ${box.title}`);
}

function addMinimumSession(boxId: string): void {
  const box = boxById[boxId];
  if (!box) return;
  
  const newState = { ...state };
  const week = getActiveWeek(newState);
  const day = getSelectedDay(newState);
  const occurrence = qualifyingSessions(week, box, 'planned');
  
  pickSessionExercises(box, occurrence).forEach((exercise) => {
    upsertExercise(day, boxId, exercise, { planned: true, done: false });
  });
  
  updateState(newState);
  setMobileView('planning');
  showToast(`${box.title} toegevoegd aan de planning`);
}

function handleExportData(): void {
  const data = exportData(state, currentUser || undefined);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `zomerfit-planner-${getActiveWeek(state).startISO}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// ============================================
// Event Listeners
// ============================================

function setupEventListeners(): void {
  // Auth tabs
  els.authTabs.forEach((button) => {
    button.addEventListener('click', () => {
      authMode = button.dataset.authMode as AuthMode;
      setAuthMessage('');
      renderAuth();
    });
  });

  // Login form
  els.loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    await loginPasswordAccount();
  });

  // Register form
  els.registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    await registerPasswordAccount();
  });

  // Send registration code
  els.sendRegisterCode.addEventListener('click', sendRegistrationCode);

  // Reset registration code when identity changes
  [els.registerUsername, els.registerEmail].forEach((input) => {
    input.addEventListener('input', resetRegistrationCodeWhenIdentityChanges);
  });

  // Logout
  els.logoutButton.addEventListener('click', handleLogout);

  // Mobile view tabs
  els.mobileViewTabs.forEach((button) => {
    button.addEventListener('click', () => setMobileView(button.dataset.mobileView as MobileView));
  });

  // Week management
  els.addWeek.addEventListener('click', () => {
    const source = els.weekDate.value ? parseISO(els.weekDate.value) : new Date();
    updateState(addWeekFromDate(state, source));
  });

  els.addCurrentWeek.addEventListener('click', () => {
    updateState(addWeekFromDate(state, new Date()));
  });

  els.addNextWeek.addEventListener('click', () => {
    const next = addDays(startOfWeek(new Date()), 7);
    updateState(addWeekFromDate(state, next));
  });

  // Week list
  els.weekList.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest('[data-week-id]');
    if (button) {
      updateState(setActiveWeek(state, button.dataset.weekId!));
    }
  });

  // Day tabs
  els.dayTabs.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest('[data-date]');
    if (button) {
      updateState(setSelectedDay(state, button.dataset.date!));
    }
  });

  // Drag and drop for day tabs
  els.dayTabs.addEventListener('dragover', (event) => {
    if (!draggedTraining) return;
    const target = (event.target as HTMLElement).closest('[data-drop-date]');
    if (!target) return;
    event.preventDefault();
    (event.dataTransfer as DataTransfer).dropEffect = 'move';
  });

  els.dayTabs.addEventListener('dragenter', (event) => {
    if (!draggedTraining) return;
    const target = (event.target as HTMLElement).closest('[data-drop-date]');
    if (target) {
      target.classList.add('is-drop-target');
    }
  });

  els.dayTabs.addEventListener('dragleave', (event) => {
    const target = (event.target as HTMLElement).closest('[data-drop-date]');
    if (target && !target.contains(event.relatedTarget as Node)) {
      target.classList.remove('is-drop-target');
    }
  });

  els.dayTabs.addEventListener('drop', (event) => {
    const target = (event.target as HTMLElement).closest('[data-drop-date]');
    if (!target) return;
    event.preventDefault();
    clearDropTargets();
    let payload = draggedTraining;
    try {
      const data = (event.dataTransfer as DataTransfer).getData('application/json');
      payload = data ? JSON.parse(data) : draggedTraining;
    } catch {
      payload = draggedTraining;
    }
    draggedTraining = null;
    if (payload) {
      updateState(moveTraining(state, payload, target.dataset.dropDate!));
    }
  });

  // Day items drag and drop
  els.dayItems.addEventListener('dragstart', (event) => {
    if ((event.target as HTMLElement).closest('button, input, textarea, label')) {
      event.preventDefault();
      return;
    }

    draggedTraining = getTrainingPayloadFromElement(event.target as HTMLElement);
    if (!draggedTraining) return;

    (event.dataTransfer as DataTransfer).effectAllowed = 'move';
    (event.dataTransfer as DataTransfer).setData('application/json', JSON.stringify(draggedTraining));
    (event.dataTransfer as DataTransfer).setData('text/plain', 'training');
  });

  els.dayItems.addEventListener('dragend', () => {
    draggedTraining = null;
    clearDropTargets();
  });

  // Mouse-based drag and drop
  els.dayItems.addEventListener('mousedown', (event) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button, input, textarea, label')) return;
    const payload = getTrainingPayloadFromElement(event.target as HTMLElement);
    if (!payload) return;
    pointerTraining = {
      payload,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    };
  });

  document.addEventListener('mousemove', (event) => {
    if (!pointerTraining) return;
    const distance = Math.hypot(event.clientX - pointerTraining.startX, event.clientY - pointerTraining.startY);
    if (distance < 8 && !pointerTraining.active) return;
    pointerTraining.active = true;
    document.body.classList.add('is-dragging-training');
    highlightDropTargetAt(event.clientX, event.clientY);
    event.preventDefault();
  });

  document.addEventListener('mouseup', (event) => {
    if (!pointerTraining) return;
    const pointerPayload = pointerTraining.payload;
    const wasActive = pointerTraining.active;
    const target = wasActive ? highlightDropTargetAt(event.clientX, event.clientY) : null;
    pointerTraining = null;
    document.body.classList.remove('is-dragging-training');
    clearDropTargets();

    if (wasActive) {
      event.preventDefault();
      if (target) {
        updateState(moveTraining(state, pointerPayload, target.dataset.dropDate!));
      }
    }
  });

  // Exercise boxes
  els.exerciseBoxes.addEventListener('input', (event) => {
    const searchInput = (event.target as HTMLElement).closest('[data-search]');
    if (!searchInput) return;
    
    // Update search term for this box
    const boxId = searchInput.dataset.search;
    const searchTerm = (searchInput as HTMLInputElement).value;
    
    // Re-render exercise boxes with updated search
    renderExerciseBoxes();
    
    // Restore focus
    const replacement = document.querySelector(`[data-search="${boxId}"]`) as HTMLInputElement;
    if (replacement) {
      replacement.focus();
      replacement.setSelectionRange(replacement.value.length, replacement.value.length);
    }
  });

  els.exerciseBoxes.addEventListener('click', (event) => {
    const option = (event.target as HTMLElement).closest('[data-option]');
    if (option) {
      const boxId = option.dataset.option;
      const exercise = option.dataset.exercise;
      
      // Toggle selection
      const selectedSet = new Set(
        Array.from(document.querySelectorAll(`[data-option="${boxId}"].is-selected`))
          .map((el) => (el as HTMLElement).dataset.exercise)
          .filter(Boolean)
      );
      
      if (selectedSet.has(exercise)) {
        selectedSet.delete(exercise);
      } else {
        selectedSet.add(exercise);
      }
      
      // Update UI
      option.classList.toggle('is-selected');
      option.setAttribute('aria-selected', String(selectedSet.has(exercise)));
      return;
    }

    const action = (event.target as HTMLElement).closest('[data-box-action]');
    if (!action) return;
    const boxId = action.dataset.boxId;
    if (!boxId) return;
    
    if (action.dataset.boxAction === 'minimum') {
      addMinimumSession(boxId);
    } else {
      addSelectedExercises(boxId, action.dataset.boxAction as 'planned' | 'done');
    }
  });

  // Day items actions
  els.dayItems.addEventListener('change', (event) => {
    if (!(event.target as HTMLElement).matches('[data-action="toggle-done"]')) return;
    const row = (event.target as HTMLElement).closest('[data-item-id]');
    if (!row) return;
    
    const newState = { ...state };
    const day = getSelectedDay(newState);
    const item = day.items.find((entry) => entry.id === row.dataset.itemId);
    if (!item) return;
    
    item.done = (event.target as HTMLInputElement).checked;
    item.doneAt = item.done ? (item.doneAt || new Date().toISOString()) : null;
    
    updateState(newState);
  });

  els.dayItems.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest('[data-action]');
    if (!button || button.dataset.action === 'toggle-done') return;
    
    const row = button.closest('[data-item-id]');
    if (!row) return;
    
    const newState = { ...state };
    const day = getSelectedDay(newState);
    const itemIndex = day.items.findIndex((entry) => entry.id === row.dataset.itemId);
    if (itemIndex === -1) return;

    if (button.dataset.action === 'remove') {
      day.items.splice(itemIndex, 1);
    }
    if (button.dataset.action === 'toggle-planned') {
      day.items[itemIndex].planned = !day.items[itemIndex].planned;
    }
    
    updateState(newState);
  });

  // Day note
  const debouncedSaveNote = debounce((note: string) => {
    const newState = { ...state };
    const day = getSelectedDay(newState);
    day.note = note;
    updateState(newState);
  }, 500);

  els.dayNote.addEventListener('input', () => {
    debouncedSaveNote(els.dayNote.value);
  });

  // Action buttons
  els.markDayDone.addEventListener('click', () => {
    updateState(markDayDone(state));
  });

  els.clearDay.addEventListener('click', () => {
    if (!window.confirm('Deze dag leegmaken?')) return;
    updateState(clearDay(state));
  });

  els.smartPlan.addEventListener('click', () => {
    updateState(applySmartPlan(state));
  });

  els.clearWeek.addEventListener('click', () => {
    if (!window.confirm('Deze week leegmaken?')) return;
    updateState(clearWeek(state));
  });

  els.printWeek.addEventListener('click', () => window.print());
  els.exportDataBtn.addEventListener('click', handleExportData);
}

// ============================================
// Initialization
// ============================================

async function initializeApp(): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const authError = params.get('auth_error');
  const authSuccess = params.get('auth') === 'success';

  try {
    const session = await checkSession();
    setBackendAvailable(true);
    currentUser = session.authenticated ? session.user : null;
    state = currentUser ? await loadServerState() : { weeks: [], activeWeekId: '', selectedDateISO: '' };
  } catch {
    setBackendAvailable(false);
    currentUser = loadSessionUser(auth);
    state = currentUser ? loadState(currentUser.id) : { weeks: [], activeWeekId: '', selectedDateISO: '' };

  // Register PWA service worker
  registerServiceWorker();
  setupPWAInstallPrompt();
  }

  setMemoizedState(state);
  els.weekDate.value = toISO(new Date());
  render();

  if (authError) {
    setAuthMessage(authError);
  }
  if (authSuccess) {
    showToast('Ingelogd');
  }
  if (authError || authSuccess) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // Setup event listeners after initial render
  setupEventListeners();
}

// ============================================
// Start the Application
// ============================================

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// Export for testing
export {
  initializeApp,
  updateState,
  getActiveWeek,
  getSelectedDay,
  validateRegistrationBasics,
  sendRegistrationCode,
  registerPasswordAccount,
  loginPasswordAccount,
  handleLogout,
  setAuthMessage,
  showToast,
};
