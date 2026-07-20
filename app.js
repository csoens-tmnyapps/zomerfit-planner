const APP_NAME = "ZomerFit Planner";
const API_BASE = "api";
const STORAGE_KEY = "zomerfit-planner-state-v1";
const AUTH_STORAGE_KEY = "zomerfit-planner-auth-v1";
const SESSION_STORAGE_KEY = "zomerfit-planner-session-v1";
const LEGACY_STORAGE_KEY = "zomerschema-op-state-v1";
const LEGACY_AUTH_STORAGE_KEY = "zomerschema-op-auth-v1";
const LEGACY_SESSION_STORAGE_KEY = "zomerschema-op-session-v1";

const boxes = [
  {
    id: "buik",
    title: "Buikoefeningen",
    color: "#0f766e",
    target: { sessions: 2, minimum: 3, label: "2x per week, 3 oefeningen" },
    exercises: [
      "30x russian twists",
      "30x wisselende knipmessen (rechts/links)",
      "20x dead bug",
      "30x korte situps",
      "30x tenen tikken",
      "60 sec. kommetje houden (armen naast de oren)",
      "30x benen laten zakken terwijl je op je rug ligt (onderrug moet op de grond blijven!)"
    ]
  },
  {
    id: "armen",
    title: "Armoefeningen",
    color: "#2563eb",
    target: { sessions: 2, minimum: 3, label: "2x per week, 3 oefeningen" },
    exercises: [
      "20x normaal pompen",
      "12 burpees met pompen",
      "30x smal pompen (mag op knieën)",
      "30x van pomphouding naar plank en terug (niet teveel schudden, poep/bekken stilhouden)",
      "20x pompen in handstand (tegen muur)",
      "20x triceps dips"
    ]
  },
  {
    id: "benen",
    title: "Beenoefeningen",
    color: "#c76a12",
    target: { sessions: 2, minimum: 3, label: "2x per week, 3 oefeningen" },
    exercises: [
      "20x burpees",
      "40x lunges (20x elke kant)",
      "40 sec. squat aanhouden",
      "30x squat jump",
      "20x op en af verhoog springen (afspringen = hurksprong tot hurkzit)",
      "40 sec. hondje houden met gestrekt been + 20x heffen (oefeningen na elkaar)",
      "20x naar kaars rollen en op 1 been recht komen (10x elke kant)",
      "30x pistol squats (15x elke kant)",
      "60 sec. tegen de muur zitten"
    ]
  },
  {
    id: "rug",
    title: "Rugoefeningen",
    color: "#2f7d32",
    target: { sessions: 2, minimum: 3, label: "2x per week, 3 oefeningen" },
    exercises: [
      "60 sec. voeten en armen gelijktijdig aanhouden, hoofd op de grond",
      "30x armen heffen, hoofd op de grond",
      "30x benen heffen, hoofd op de grond",
      "30 sec. benen aanhouden (zo hoog mogelijk)",
      "30 sec. armen aanhouden in buiklig, hoofd op de grond (armen zijn schouderhoogte)",
      "30x armen heffen, in buiklig, hoofd op de grond (armen zijn schouderhoogte)",
      "20x armen van beneden naar boven brengen, in buiklig"
    ]
  },
  {
    id: "vormspanning",
    title: "Vormspanning",
    color: "#6d5dd3",
    target: { sessions: 1, minimum: 3, label: "1x per week, 3 oefeningen" },
    exercises: [
      "60 sec. pomphouding staan op ellebogen",
      "30 sec. pomphouding staan terwijl je linkerbeen en rechterarm lost",
      "30 sec. pomphouding staan terwijl je rechterbeen en linkerarm lost",
      "30 sec. pomphouding linkerkant",
      "30 sec. pomphouding rechterkant",
      "20x van pomphouding op de ellebogen naar pomphouding op de handen stappen (elke kant 10x)",
      "1 mat pomphouding wandelen (met sliders of iets anders glad)",
      "20x bridge en bekken laten zakken (niet in de rug!)",
      "20x bekken naar omhoog duwen als je in bridge staat met 1 been omhoog (10 x elke kant)"
    ]
  },
  {
    id: "handstand",
    title: "Handstandscholing",
    color: "#be123c",
    target: { sessions: 1, minimum: 3, label: "1x per week, 3 oefeningen" },
    exercises: [
      "40 sec. handstand staan met buik tegen de muur",
      "20x handstand met buik naar muur staan (niet tegen de muur) en 1 been tegen muur laten botsen + terug naar handstand brengen (10x elke kant)",
      "2 matten handstand wandelen",
      "30 sec. in hoekje op verhoog staan (voeten op verhoog, benen gestrekt en poep boven schouders)",
      "20 sec. in hoekje op verhoog staan en rechterbeen omhoog houden",
      "20 sec. in hoekje op verhoog staan en linkerbeen omhoog houden",
      "5x in hoekje op verhoog staan met linkerbeen omhoog en rechterbeen bij linkerbeen brengen",
      "5x in hoekje op verhoog staan met rechterbeen omhoog en linkerbeen bij rechterbeen brengen"
    ]
  },
  {
    id: "lenigheid",
    title: "Lenigheid",
    color: "#0e7490",
    target: { sessions: 2, all: true, label: "2x per week, alle oefeningen" },
    exercises: [
      "Warm je goed op!!",
      "10x elk been voorwaarts zwaaien",
      "10x elk been zijwaarts zwaaien",
      "10x elk been naald zwaaien",
      "10x op en neer gaan in spreidzit + 40sec blijven liggen",
      "5x doorzwemmen",
      "1 minuut elke kant spagaat (waarvan 30sec handen los)",
      "1 minuut lateraal",
      "2x 30 seconden goede kant spagaat op een verhoogje",
      "2x 30 seconden lateraal op een verhoogje",
      "Rug losmaken",
      "3x naar brug vallen en rechtkomen",
      "3x naar brug vallen en overzwaaien"
    ]
  }
];

const boxById = Object.fromEntries(boxes.map((box) => [box.id, box]));
const selectedByBox = {};
const searchByBox = {};

const els = {
  authShell: document.getElementById("authShell"),
  appShell: document.getElementById("appShell"),
  authTabs: document.querySelectorAll("[data-auth-mode]"),
  loginForm: document.getElementById("loginForm"),
  registerForm: document.getElementById("registerForm"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  registerUsername: document.getElementById("registerUsername"),
  registerEmail: document.getElementById("registerEmail"),
  registerPassword: document.getElementById("registerPassword"),
  registerPasswordConfirm: document.getElementById("registerPasswordConfirm"),
  registrationStepDetails: document.getElementById("registrationStepDetails"),
  registrationStepCode: document.getElementById("registrationStepCode"),
  registerHelp: document.getElementById("registerHelp"),
  registerVerificationStep: document.getElementById("registerVerificationStep"),
  registerCode: document.getElementById("registerCode"),
  sendRegisterCode: document.getElementById("sendRegisterCode"),
  mailPreview: document.getElementById("mailPreview"),
  mailPreviewCode: document.getElementById("mailPreviewCode"),
  authMessage: document.getElementById("authMessage"),
  currentUserLabel: document.getElementById("currentUserLabel"),
  logoutButton: document.getElementById("logoutButton"),
  mobileViewTabs: document.querySelectorAll("[data-mobile-view]"),
  mobilePanels: document.querySelectorAll("[data-mobile-panel]"),
  weekDate: document.getElementById("weekDate"),
  addWeek: document.getElementById("addWeek"),
  addCurrentWeek: document.getElementById("addCurrentWeek"),
  addNextWeek: document.getElementById("addNextWeek"),
  weekList: document.getElementById("weekList"),
  weekScore: document.getElementById("weekScore"),
  requirementSummary: document.getElementById("requirementSummary"),
  gapList: document.getElementById("gapList"),
  smartPlan: document.getElementById("smartPlan"),
  clearWeek: document.getElementById("clearWeek"),
  printWeek: document.getElementById("printWeek"),
  exportData: document.getElementById("exportData"),
  weekLabel: document.getElementById("weekLabel"),
  weekRange: document.getElementById("weekRange"),
  plannedTotal: document.getElementById("plannedTotal"),
  doneTotal: document.getElementById("doneTotal"),
  dayTabs: document.getElementById("dayTabs"),
  selectedDayLabel: document.getElementById("selectedDayLabel"),
  selectedDateLabel: document.getElementById("selectedDateLabel"),
  selectedDayChip: document.getElementById("selectedDayChip"),
  markDayDone: document.getElementById("markDayDone"),
  clearDay: document.getElementById("clearDay"),
  dayItems: document.getElementById("dayItems"),
  dayNote: document.getElementById("dayNote"),
  exerciseBoxes: document.getElementById("exerciseBoxes"),
  toast: document.getElementById("toast")
};

const icons = {
  plus: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  calendar: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v4M17 3v4M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  trash: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  print: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  download: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  spark: '<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 9 10l-7 3 7 3 4 6 3-7 6-2-6-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
};

const dateFormatter = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  month: "long",
  year: "numeric"
});
const shortDateFormatter = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  month: "long"
});
const dayFormatter = new Intl.DateTimeFormat("nl-BE", { weekday: "long" });
const fullDayFormatter = new Intl.DateTimeFormat("nl-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

let auth = loadAuth();
let authMode = "login";
let currentUser = null;
let state = normalizeState(null);
let toastTimer = null;
let pendingRegistration = null;
let draggedTraining = null;
let pointerTraining = null;
let backendAvailable = false;
let stateSaveTimer = null;
let mobileView = "planning";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buttonLabel(icon, label) {
  return `${icons[icon] || ""}<span>${escapeHtml(label)}</span>`;
}

function setMobileView(view) {
  mobileView = view;
  renderMobileView();
}

function renderMobileView() {
  els.mobileViewTabs.forEach((button) => {
    const isActive = button.dataset.mobileView === mobileView;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  els.mobilePanels.forEach((panel) => {
    panel.classList.toggle("is-mobile-hidden", panel.dataset.mobilePanel !== mobileView);
  });
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}/${path}`, {
    method: options.method || "GET",
    credentials: "same-origin",
    headers: options.body ? { "Content-Type": "application/json" } : {},
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("Server-API is niet beschikbaar.");
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Serveractie mislukt.");
  }
  return data;
}

async function loadServerState() {
  const data = await apiRequest("planning.php");
  return normalizeState(data.state);
}

function persistServerStateSoon() {
  window.clearTimeout(stateSaveTimer);
  stateSaveTimer = window.setTimeout(() => {
    apiRequest("planning.php", {
      method: "POST",
      body: { state }
    }).catch((error) => {
      showToast(`Planning niet gesynchroniseerd: ${error.message}`);
    });
  }, 350);
}

async function persistServerStateNow() {
  window.clearTimeout(stateSaveTimer);
  await apiRequest("planning.php", {
    method: "POST",
    body: { state }
  });
}

function parseISO(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, amount) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + amount);
  return next;
}

function startOfWeek(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  return start;
}

function getWeekNumber(date) {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
}

function weekDays(week) {
  const start = parseISO(week.startISO);
  return Array.from({ length: 7 }, (_, index) => toISO(addDays(start, index)));
}

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createWeek(startISO) {
  const days = {};
  weekDays({ startISO }).forEach((iso) => {
    days[iso] = { items: [], note: "" };
  });
  return {
    id: startISO,
    startISO,
    createdAt: new Date().toISOString(),
    days
  };
}

function normalizeState(raw) {
  const today = new Date();
  const currentWeekISO = toISO(startOfWeek(today));
  const fallback = {
    weeks: [createWeek(currentWeekISO)],
    activeWeekId: currentWeekISO,
    selectedDateISO: toISO(today)
  };

  if (!raw || !Array.isArray(raw.weeks) || raw.weeks.length === 0) {
    return fallback;
  }

  const weeks = raw.weeks
    .filter((week) => week && week.startISO)
    .map((week) => {
      const startISO = toISO(startOfWeek(parseISO(week.startISO)));
      const next = {
        id: startISO,
        startISO,
        createdAt: week.createdAt || new Date().toISOString(),
        days: {}
      };
      weekDays(next).forEach((iso) => {
        const sourceDay = week.days && week.days[iso] ? week.days[iso] : {};
        next.days[iso] = {
          items: Array.isArray(sourceDay.items) ? sourceDay.items : [],
          note: sourceDay.note || ""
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
  const selectedDateISO = weekDays(activeWeek).includes(raw.selectedDateISO)
    ? raw.selectedDateISO
    : activeWeek.startISO;

  return { weeks: uniqueWeeks, activeWeekId, selectedDateISO };
}

function loadAuth() {
  try {
    const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY) || localStorage.getItem(LEGACY_AUTH_STORAGE_KEY);
    const parsed = JSON.parse(storedAuth);
    return {
      users: Array.isArray(parsed?.users) ? parsed.users : []
    };
  } catch {
    return { users: [] };
  }
}

function saveAuth() {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

function loadSessionUser() {
  try {
    const storedSession = localStorage.getItem(SESSION_STORAGE_KEY) || localStorage.getItem(LEGACY_SESSION_STORAGE_KEY);
    const session = JSON.parse(storedSession);
    return auth.users.find((user) => user.id === session?.userId) || null;
  } catch {
    return null;
  }
}

function setAuthMessage(message, tone = "error") {
  els.authMessage.textContent = message;
  els.authMessage.style.color = tone === "success" ? "var(--teal)" : "var(--rose)";
}

function normalizeUsername(username) {
  return username.trim().toLowerCase();
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function generateVerificationCode() {
  if (window.crypto && typeof window.crypto.getRandomValues === "function") {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return String(values[0] % 1000000).padStart(6, "0");
  }
  return String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getAccountStateKey(userId) {
  return `${STORAGE_KEY}:${userId}`;
}

function getLegacyAccountStateKey(userId) {
  return `${LEGACY_STORAGE_KEY}:${userId}`;
}

function makeSalt() {
  if (window.crypto && typeof window.crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function hashPassword(password, salt) {
  const payload = `${salt}:${password}`;
  if (window.crypto?.subtle && window.TextEncoder) {
    const bytes = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  let hash = 2166136261;
  for (let index = 0; index < payload.length; index += 1) {
    hash ^= payload.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

function initializeUserState(userId, importLegacy) {
  const key = getAccountStateKey(userId);
  if (localStorage.getItem(key)) return;

  let initialState = normalizeState(null);
  const legacyAccountState = localStorage.getItem(getLegacyAccountStateKey(userId));
  if (legacyAccountState) {
    try {
      initialState = normalizeState(JSON.parse(legacyAccountState));
      localStorage.setItem(key, JSON.stringify(initialState));
      return;
    } catch {
      initialState = normalizeState(null);
    }
  }

  if (importLegacy) {
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY));
      initialState = normalizeState(legacy);
    } catch {
      initialState = normalizeState(null);
    }
  }

  localStorage.setItem(key, JSON.stringify(initialState));
}

function startSession(user) {
  currentUser = user;
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId: user.id }));
  state = loadState(user.id);
  setAuthMessage("");
  render();
}

async function logout() {
  if (backendAvailable) {
    try {
      if (currentUser) {
        await persistServerStateNow();
      }
      await apiRequest("auth.php?action=logout", { method: "POST", body: {} });
    } catch {
      // UI logout should still continue if the network reply is unavailable.
    }
  } else {
    saveState();
  }
  currentUser = null;
  if (!backendAvailable) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
  state = normalizeState(null);
  render();
  setAuthMessage("Je bent uitgelogd.", "success");
}

function validateRegistrationBasics(checkLocalUsers = true) {
  const username = els.registerUsername.value.trim();
  const normalizedUsername = normalizeUsername(username);
  const email = els.registerEmail.value.trim();
  const normalizedEmail = normalizeEmail(email);
  const password = els.registerPassword.value;
  const confirm = els.registerPasswordConfirm.value;

  if (normalizedUsername.length < 3) {
    return { valid: false, message: "Gebruik minstens 3 tekens voor je username." };
  }
  if (!isValidEmail(normalizedEmail)) {
    return { valid: false, message: "Gebruik een geldig e-mailadres." };
  }
  if (password.length < 6) {
    return { valid: false, message: "Gebruik minstens 6 tekens voor je password." };
  }
  if (password !== confirm) {
    return { valid: false, message: "De passwords komen niet overeen." };
  }
  if (checkLocalUsers && auth.users.some((user) => user.normalizedUsername === normalizedUsername)) {
    return { valid: false, message: "Deze username bestaat al." };
  }
  if (checkLocalUsers && auth.users.some((user) => user.normalizedEmail === normalizedEmail)) {
    return { valid: false, message: "Dit e-mailadres is al gebruikt." };
  }

  return { valid: true, username, normalizedUsername, email, normalizedEmail };
}

function setRegistrationCodeStep(isVisible) {
  els.registerVerificationStep.hidden = !isVisible;
  els.registerCode.required = isVisible;
  els.registrationStepDetails.classList.toggle("is-active", !isVisible);
  els.registrationStepDetails.classList.toggle("is-complete", isVisible);
  els.registrationStepCode.classList.toggle("is-active", isVisible);
  els.registerHelp.textContent = isVisible
    ? "Check je mailbox en vul de code hieronder in om je account te bevestigen."
    : "Vul eerst je gegevens in. Daarna sturen we een verificatiecode naar je mailbox voor de volgende stap.";
  els.sendRegisterCode.textContent = isVisible ? "Nieuwe code sturen" : "Verificatiecode aanvragen";
  if (!isVisible) {
    els.registerCode.value = "";
    els.mailPreview.hidden = true;
    els.mailPreviewCode.textContent = "";
  }
}

function resetRegistrationCodeStep(message = "") {
  pendingRegistration = null;
  setRegistrationCodeStep(false);
  if (message) {
    setAuthMessage(message);
  }
}

function resetRegistrationCodeWhenIdentityChanges() {
  if (!pendingRegistration) return;

  const normalizedUsername = normalizeUsername(els.registerUsername.value);
  const normalizedEmail = normalizeEmail(els.registerEmail.value);
  if (
    pendingRegistration.normalizedUsername !== normalizedUsername ||
    pendingRegistration.normalizedEmail !== normalizedEmail
  ) {
    resetRegistrationCodeStep("Vraag een nieuwe code aan voor deze username en e-mail.");
  }
}

function sendRegistrationCode() {
  const validation = validateRegistrationBasics(!backendAvailable);
  if (!validation.valid) {
    setAuthMessage(validation.message);
    return;
  }

  if (backendAvailable) {
    apiRequest("auth.php?action=request-code", {
      method: "POST",
      body: {
        username: validation.username,
        email: validation.email
      }
    })
      .then((data) => {
        pendingRegistration = {
          username: validation.username,
          normalizedUsername: validation.normalizedUsername,
          email: validation.email,
          normalizedEmail: validation.normalizedEmail,
          expiresAt: Date.now() + 10 * 60 * 1000
        };
        els.mailPreview.hidden = true;
        els.mailPreviewCode.textContent = "";
        setRegistrationCodeStep(true);
        setAuthMessage(`${data.message || `Er is een code naar ${validation.email} gestuurd.`} Gebruik die code hieronder.`, "success");
        els.registerCode.focus();
      })
      .catch((error) => setAuthMessage(error.message));
    return;
  }

  const code = generateVerificationCode();
  pendingRegistration = {
    username: validation.username,
    normalizedUsername: validation.normalizedUsername,
    email: validation.email,
    normalizedEmail: validation.normalizedEmail,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000
  };

  setRegistrationCodeStep(true);
  els.mailPreview.hidden = false;
  els.mailPreviewCode.textContent = code;
  setAuthMessage(`Er is een code naar ${validation.email} gestuurd. Gebruik die code hieronder.`, "success");
  els.registerCode.focus();
}

async function registerPasswordAccount() {
  const validation = validateRegistrationBasics(!backendAvailable);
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

  if (backendAvailable) {
    if (!enteredCode) {
      setAuthMessage("Vul de verificatiecode uit je mailbox in.");
      return;
    }

    try {
      const data = await apiRequest("auth.php?action=register", {
        method: "POST",
        body: {
          username: validation.username,
          email: validation.email,
          password,
          code: enteredCode
        }
      });
      els.registerForm.reset();
      resetRegistrationCodeStep();
      currentUser = data.user;
      state = await loadServerState();
      setAuthMessage("");
      render();
      showToast(data.message || "Je user is aangemaakt.");
    } catch (error) {
      setAuthMessage(error.message);
    }
    return;
  }

  if (Date.now() > pendingRegistration.expiresAt) {
    setAuthMessage("De verificatiecode is verlopen. Vraag een nieuwe code aan.");
    resetRegistrationCodeStep();
    return;
  }
  if (
    pendingRegistration.normalizedUsername !== validation.normalizedUsername ||
    pendingRegistration.normalizedEmail !== validation.normalizedEmail
  ) {
    setAuthMessage("Vraag een nieuwe code aan voor deze username en e-mail.");
    return;
  }
  if (enteredCode !== pendingRegistration.code) {
    setAuthMessage("De verificatiecode klopt niet.");
    return;
  }

  const importLegacy = auth.users.length === 0 && Boolean(localStorage.getItem(LEGACY_STORAGE_KEY));
  const salt = makeSalt();
  const user = {
    id: `password-${makeId()}`,
    provider: "password",
    username: validation.username,
    normalizedUsername: validation.normalizedUsername,
    email: validation.email,
    normalizedEmail: validation.normalizedEmail,
    displayName: validation.username,
    emailVerified: true,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString()
  };
  auth.users.push(user);
  saveAuth();
  initializeUserState(user.id, importLegacy);
  els.registerForm.reset();
  resetRegistrationCodeStep();
  startSession(user);
  showToast("Je user is aangemaakt.");
}

async function loginPasswordAccount() {
  const normalizedUsername = normalizeUsername(els.loginUsername.value);
  const password = els.loginPassword.value;

  if (backendAvailable) {
    try {
      const data = await apiRequest("auth.php?action=login", {
        method: "POST",
        body: {
          username: els.loginUsername.value,
          password
        }
      });
      els.loginForm.reset();
      currentUser = data.user;
      state = await loadServerState();
      setAuthMessage("");
      render();
      showToast("Ingelogd");
    } catch (error) {
      setAuthMessage(error.message);
    }
    return;
  }

  const user = auth.users.find(
    (entry) => entry.provider === "password" && entry.normalizedUsername === normalizedUsername
  );

  if (!user) {
    setAuthMessage("Geen account gevonden voor deze username.");
    return;
  }

  const passwordHash = await hashPassword(password, user.salt);
  if (passwordHash !== user.passwordHash) {
    setAuthMessage("Password is niet juist.");
    return;
  }

  els.loginForm.reset();
  startSession(user);
  showToast("Ingelogd");
}

function loadState(userId = currentUser?.id) {
  try {
    const key = userId ? getAccountStateKey(userId) : STORAGE_KEY;
    const legacyKey = userId ? getLegacyAccountStateKey(userId) : LEGACY_STORAGE_KEY;
    return normalizeState(JSON.parse(localStorage.getItem(key) || localStorage.getItem(legacyKey)));
  } catch {
    return normalizeState(null);
  }
}

function saveState() {
  if (!currentUser) return;
  if (backendAvailable) {
    localStorage.setItem(getAccountStateKey(currentUser.id), JSON.stringify(state));
    persistServerStateSoon();
    return;
  }
  localStorage.setItem(getAccountStateKey(currentUser.id), JSON.stringify(state));
}

function getActiveWeek() {
  return state.weeks.find((week) => week.id === state.activeWeekId) || state.weeks[0];
}

function getSelectedDay() {
  const week = getActiveWeek();
  return week.days[state.selectedDateISO];
}

function countItems(day, key) {
  return day.items.filter((item) => item[key]).length;
}

function uniqueExercisesForDay(day, boxId, key) {
  return new Set(
    day.items
      .filter((item) => item.boxId === boxId && item[key])
      .map((item) => item.exercise)
  );
}

function qualifyingSessions(week, box, key) {
  return weekDays(week).filter((iso) => {
    const day = week.days[iso];
    const unique = uniqueExercisesForDay(day, box.id, key);
    if (box.target.all) {
      return box.exercises.every((exercise) => unique.has(exercise));
    }
    return unique.size >= box.target.minimum;
  }).length;
}

function plannedSessions(week, box) {
  return weekDays(week).filter((iso) =>
    week.days[iso].items.some((item) => item.boxId === box.id && item.planned)
  ).length;
}

function shortBoxTitle(box) {
  return box.title
    .replace(/oefeningen$/i, "")
    .replace(/scholing$/i, "")
    .trim();
}

function dayRequirementTags(day) {
  return boxes.map((box) => {
    const planned = uniqueExercisesForDay(day, box.id, "planned").size;
    const done = uniqueExercisesForDay(day, box.id, "done").size;
    if (!planned && !done) return "";

    const parts = [];
    if (planned) parts.push(`${planned} gepland`);
    if (done) parts.push(`${done} gedaan`);
    const visibleCount = planned && done
      ? `${planned}/${done}`
      : planned
        ? `${planned} gepland`
        : `${done} gedaan`;
    return `
      <span class="day-requirement-chip" style="--box-color: ${box.color};" title="${escapeHtml(box.title)}: ${escapeHtml(parts.join(", "))}">
        ${escapeHtml(shortBoxTitle(box))} ${escapeHtml(visibleCount)}
      </span>
    `;
  }).join("");
}

function weekTotals(week) {
  return weekDays(week).reduce(
    (total, iso) => {
      const day = week.days[iso];
      total.planned += countItems(day, "planned");
      total.done += countItems(day, "done");
      return total;
    },
    { planned: 0, done: 0 }
  );
}

function upsertExercise(day, boxId, exercise, updates) {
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
    doneAt: updates.done ? new Date().toISOString() : null
  });
}

function pickSessionExercises(box, occurrence) {
  if (box.target.all) {
    return box.exercises;
  }
  const amount = box.target.minimum;
  return Array.from({ length: amount }, (_, index) => {
    const exerciseIndex = (occurrence * amount + index) % box.exercises.length;
    return box.exercises[exerciseIndex];
  });
}

function addWeekFromDate(date) {
  const startISO = toISO(startOfWeek(date));
  if (!state.weeks.some((week) => week.id === startISO)) {
    state.weeks.push(createWeek(startISO));
    state.weeks.sort((a, b) => a.startISO.localeCompare(b.startISO));
  }
  state.activeWeekId = startISO;
  state.selectedDateISO = startISO;
  saveState();
  render();
  showToast("Week toegevoegd");
}

function setActiveWeek(weekId) {
  const week = state.weeks.find((item) => item.id === weekId);
  if (!week) return;
  state.activeWeekId = weekId;
  state.selectedDateISO = week.startISO;
  saveState();
  render();
}

function setSelectedDay(dateISO) {
  state.selectedDateISO = dateISO;
  saveState();
  render();
}

function addSelectedExercises(boxId, mode) {
  const box = boxById[boxId];
  const selected = Array.from(selectedByBox[boxId] || []);
  if (!selected.length) {
    showToast("Selecteer eerst oefeningen in deze box");
    return;
  }
  const day = getSelectedDay();
  selected.forEach((exercise) => {
    upsertExercise(day, boxId, exercise, {
      planned: mode === "planned",
      done: mode === "done"
    });
  });
  selectedByBox[boxId] = new Set();
  saveState();
  render();
  setMobileView("planning");
  showToast(`${selected.length} oefening${selected.length === 1 ? "" : "en"} toegevoegd aan ${box.title}`);
}

function addMinimumSession(boxId) {
  const box = boxById[boxId];
  const week = getActiveWeek();
  const day = getSelectedDay();
  const occurrence = qualifyingSessions(week, box, "planned");
  pickSessionExercises(box, occurrence).forEach((exercise) => {
    upsertExercise(day, boxId, exercise, { planned: true, done: false });
  });
  saveState();
  render();
  setMobileView("planning");
  showToast(`${box.title} toegevoegd aan de planning`);
}

function applySmartPlan() {
  const week = getActiveWeek();
  const pattern = [
    { day: 0, boxes: ["buik", "benen", "vormspanning"] },
    { day: 1, boxes: ["lenigheid"] },
    { day: 2, boxes: ["armen", "rug", "handstand"] },
    { day: 3, boxes: ["buik", "benen", "lenigheid"] },
    { day: 4, boxes: ["armen", "rug"] }
  ];
  const occurrences = {};
  pattern.forEach((entry) => {
    const iso = weekDays(week)[entry.day];
    const day = week.days[iso];
    entry.boxes.forEach((boxId) => {
      const box = boxById[boxId];
      const occurrence = occurrences[boxId] || 0;
      pickSessionExercises(box, occurrence).forEach((exercise) => {
        upsertExercise(day, boxId, exercise, { planned: true, done: false });
      });
      occurrences[boxId] = occurrence + 1;
    });
  });
  saveState();
  render();
  showToast("Weekvoorstel toegevoegd");
}

function clearWeek() {
  const week = getActiveWeek();
  if (!window.confirm("Deze week leegmaken?")) return;
  weekDays(week).forEach((iso) => {
    week.days[iso] = { items: [], note: "" };
  });
  saveState();
  render();
  showToast("Week leeggemaakt");
}

function clearDay() {
  if (!window.confirm("Deze dag leegmaken?")) return;
  const day = getSelectedDay();
  day.items = [];
  day.note = "";
  saveState();
  render();
  showToast("Dag leeggemaakt");
}

function markDayDone() {
  const day = getSelectedDay();
  if (!day.items.length) {
    showToast("Geen oefeningen op deze dag");
    return;
  }
  day.items.forEach((item) => {
    item.done = true;
    item.doneAt = item.doneAt || new Date().toISOString();
  });
  saveState();
  render();
  showToast("Alle oefeningen van deze dag staan op gedaan");
}

function mergeMovedItems(targetDay, movedItems) {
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
    targetDay.items.push(movedItem);
  });
}

function getTrainingPayloadFromElement(element) {
  const itemRow = element.closest(".item-row[data-item-id]");
  const group = itemRow ? null : element.closest(".day-group[data-box-id]");
  if (itemRow) {
    return {
      type: "item",
      itemId: itemRow.dataset.itemId,
      fromDate: itemRow.dataset.fromDate
    };
  }
  if (group) {
    return {
      type: "group",
      boxId: group.dataset.boxId,
      fromDate: group.dataset.fromDate
    };
  }
  return null;
}

function clearDropTargets() {
  document.querySelectorAll(".day-tab.is-drop-target").forEach((tab) => tab.classList.remove("is-drop-target"));
}

function highlightDropTargetAt(x, y) {
  clearDropTargets();
  const target = document.elementFromPoint(x, y)?.closest("[data-drop-date]");
  if (target) {
    target.classList.add("is-drop-target");
  }
  return target;
}

function moveDraggedTraining(payload, targetDateISO) {
  const week = getActiveWeek();
  const sourceDay = week.days[payload.fromDate];
  const targetDay = week.days[targetDateISO];
  if (!sourceDay || !targetDay) return;
  if (payload.fromDate === targetDateISO) {
    showToast("Training staat al op deze dag");
    return;
  }

  let movedItems = [];
  if (payload.type === "group") {
    movedItems = sourceDay.items.filter((item) => item.boxId === payload.boxId);
    sourceDay.items = sourceDay.items.filter((item) => item.boxId !== payload.boxId);
  }

  if (payload.type === "item") {
    const itemIndex = sourceDay.items.findIndex((item) => item.id === payload.itemId);
    if (itemIndex !== -1) {
      movedItems = sourceDay.items.splice(itemIndex, 1);
    }
  }

  if (!movedItems.length) {
    showToast("Geen training gevonden om te verplaatsen");
    return;
  }

  mergeMovedItems(targetDay, movedItems);
  state.selectedDateISO = targetDateISO;
  saveState();
  render();
  showToast(`Training verplaatst naar ${shortDateFormatter.format(parseISO(targetDateISO))}`);
}

function exportData() {
  const data = {
    exportedAt: new Date().toISOString(),
    source: APP_NAME,
    account: currentUser
      ? {
          username: currentUser.username,
          provider: currentUser.provider
        }
      : null,
    state
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `zomerfit-planner-${getActiveWeek().startISO}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function renderWeekList() {
  els.weekList.innerHTML = state.weeks.map((week) => {
    const start = parseISO(week.startISO);
    const end = addDays(start, 6);
    const totals = weekTotals(week);
    return `
      <button class="week-button ${week.id === state.activeWeekId ? "is-active" : ""}" type="button" data-week-id="${week.id}">
        <span>
          <strong>Week ${getWeekNumber(start)}</strong>
          <span>${escapeHtml(shortDateFormatter.format(start))} tot ${escapeHtml(shortDateFormatter.format(end))}</span>
        </span>
        <span class="mini-chip">${totals.done} gedaan</span>
      </button>
    `;
  }).join("");
}

function renderRequirements() {
  const week = getActiveWeek();
  let complete = 0;
  const rows = boxes.map((box) => {
    const planned = plannedSessions(week, box);
    const done = qualifyingSessions(week, box, "done");
    const isComplete = done >= box.target.sessions;
    if (isComplete) complete += 1;
    const percent = Math.min(100, Math.round((done / box.target.sessions) * 100));
    return `
      <div class="requirement-row" style="--meter-color: ${box.color}; --meter-width: ${percent}%;">
        <div class="requirement-title">
          <strong>${escapeHtml(box.title)}</strong>
          <span class="status-chip ${isComplete ? "done" : ""}">${done}/${box.target.sessions}</span>
          <span>${escapeHtml(box.target.label)}</span>
        </div>
        <div class="requirement-numbers">
          <span>Planning ${Math.min(planned, box.target.sessions)}/${box.target.sessions}</span>
          <span>Gedaan ${Math.min(done, box.target.sessions)}/${box.target.sessions}</span>
        </div>
        <div class="meter"><span></span></div>
      </div>
    `;
  });

  const gaps = boxes
    .map((box) => ({ box, missing: Math.max(0, box.target.sessions - qualifyingSessions(week, box, "done")) }))
    .filter((item) => item.missing > 0);

  els.weekScore.textContent = `${complete}/${boxes.length}`;
  els.requirementSummary.innerHTML = rows.join("");
  els.gapList.innerHTML = gaps.length
    ? gaps.map(({ box, missing }) => `<div class="gap-item">Nog ${missing}x ${escapeHtml(box.title)} uitvoeren</div>`).join("")
    : '<div class="gap-item complete">Alle vereisten zijn uitgevoerd</div>';
}

function renderWeekHeader() {
  const week = getActiveWeek();
  const start = parseISO(week.startISO);
  const end = addDays(start, 6);
  const totals = weekTotals(week);
  els.weekLabel.textContent = `Week ${getWeekNumber(start)}`;
  els.weekRange.textContent = `${dateFormatter.format(start)} tot ${dateFormatter.format(end)}`;
  els.plannedTotal.textContent = `${totals.planned} gepland`;
  els.doneTotal.textContent = `${totals.done} gedaan`;
}

function renderDayTabs() {
  const week = getActiveWeek();
  const todayISO = toISO(new Date());
  els.dayTabs.innerHTML = weekDays(week).map((iso) => {
    const date = parseISO(iso);
    const day = week.days[iso];
    const requirementTags = dayRequirementTags(day);
    return `
      <button
        class="day-tab ${iso === state.selectedDateISO ? "is-active" : ""} ${iso === todayISO ? "is-today" : ""}"
        type="button"
        data-date="${iso}"
        data-drop-date="${iso}"
      >
        <strong>${escapeHtml(dayFormatter.format(date))}</strong>
        <span>${escapeHtml(shortDateFormatter.format(date))}</span>
        <span>${countItems(day, "planned")} gepland, ${countItems(day, "done")} gedaan</span>
        <span class="day-requirement-tags">${requirementTags}</span>
      </button>
    `;
  }).join("");
}

function renderDayItems() {
  const day = getSelectedDay();
  const selectedDate = parseISO(state.selectedDateISO);
  els.selectedDayLabel.textContent = "Geselecteerde dag";
  els.selectedDateLabel.textContent = fullDayFormatter.format(selectedDate);
  els.selectedDayChip.textContent = shortDateFormatter.format(selectedDate);
  els.dayNote.value = day.note || "";

  if (!day.items.length) {
    els.dayItems.innerHTML = '<div class="empty-state">Nog geen planning of registratie voor deze dag</div>';
    return;
  }

  const groups = boxes
    .map((box) => ({
      box,
      items: day.items.filter((item) => item.boxId === box.id)
    }))
    .filter((group) => group.items.length);

  els.dayItems.innerHTML = groups.map(({ box, items }) => {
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
        ${items.map((item) => renderItem(item)).join("")}
      </section>
    `;
  }).join("");
}

function renderItem(item) {
  const box = boxById[item.boxId];
  return `
    <article
      class="item-row ${item.done ? "is-done" : ""}"
      data-item-id="${item.id}"
      data-drag-type="item"
      data-from-date="${state.selectedDateISO}"
      draggable="true"
      title="Sleep naar een andere dag"
    >
      <label class="item-check" aria-label="Gedaan">
        <input type="checkbox" data-action="toggle-done" ${item.done ? "checked" : ""}>
      </label>
      <div class="item-copy">
        <strong>${escapeHtml(item.exercise)}</strong>
        <div class="item-meta">
          <span class="status-chip" style="border-color: ${box.color};">${escapeHtml(box.title)}</span>
          ${item.planned ? '<span class="status-chip planned">Gepland</span>' : '<span class="status-chip extra">Extra</span>'}
          ${item.done ? '<span class="status-chip done">Gedaan</span>' : ""}
        </div>
      </div>
      <div class="item-actions">
        <button class="icon-button" type="button" data-action="toggle-planned" aria-label="Planning wisselen">${icons.calendar}</button>
        <button class="icon-button" type="button" data-action="remove" aria-label="Verwijderen">${icons.trash}</button>
      </div>
    </article>
  `;
}

function renderExerciseBoxes() {
  els.exerciseBoxes.innerHTML = boxes.map((box) => {
    const term = searchByBox[box.id] || "";
    const selected = selectedByBox[box.id] || new Set();
    const filtered = box.exercises.filter((exercise) => exercise.toLowerCase().includes(term.toLowerCase()));
    return `
      <section class="exercise-box" style="--box-color: ${box.color};">
        <div class="box-topline">
          <h3>${escapeHtml(box.title)}</h3>
          <span>${escapeHtml(box.target.label)}</span>
        </div>
        <input class="box-search" type="search" value="${escapeHtml(term)}" data-search="${box.id}" aria-label="Zoeken in ${escapeHtml(box.title)}" placeholder="Zoeken">
        <div class="listbox" role="listbox" aria-label="${escapeHtml(box.title)}" aria-multiselectable="true">
          ${filtered.length ? filtered.map((exercise) => `
            <button
              class="list-option ${selected.has(exercise) ? "is-selected" : ""}"
              type="button"
              role="option"
              aria-selected="${selected.has(exercise)}"
              data-option="${box.id}"
              data-exercise="${escapeHtml(exercise)}"
            >${escapeHtml(exercise)}</button>
          `).join("") : '<span class="listbox-empty">Geen resultaat</span>'}
        </div>
        <div class="box-actions">
          <button class="soft-button" type="button" data-box-action="minimum" data-box-id="${box.id}">${buttonLabel("spark", "Sessie")}</button>
          <button class="primary-button" type="button" data-box-action="planned" data-box-id="${box.id}">${buttonLabel("calendar", "Plan")}</button>
          <button class="soft-button" type="button" data-box-action="done" data-box-id="${box.id}">${buttonLabel("check", "Gedaan")}</button>
        </div>
      </section>
    `;
  }).join("");
}

function renderButtons() {
  els.addWeek.innerHTML = buttonLabel("plus", "Week");
  els.printWeek.innerHTML = buttonLabel("print", "Print");
  els.exportData.innerHTML = buttonLabel("download", "Export");
  els.smartPlan.innerHTML = buttonLabel("spark", "Weekvoorstel");
  els.clearWeek.innerHTML = buttonLabel("trash", "Week leegmaken");
  els.markDayDone.innerHTML = buttonLabel("check", "Alles gedaan");
  els.clearDay.innerHTML = buttonLabel("trash", "Dag leeg");
}

function renderAuth() {
  els.authShell.hidden = Boolean(currentUser);
  els.appShell.hidden = !currentUser;
  els.loginForm.hidden = authMode !== "login";
  els.registerForm.hidden = authMode !== "register";
  els.authTabs.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.authMode === authMode);
  });
  renderMobileView();
}

function renderCurrentUser() {
  if (!currentUser) return;
  els.currentUserLabel.textContent = currentUser.displayName || currentUser.username;
}

function render() {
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
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 2400);
}

async function initializeApp() {
  const params = new URLSearchParams(window.location.search);
  const authError = params.get("auth_error");
  const authSuccess = params.get("auth") === "success";

  try {
    const session = await apiRequest("auth.php?action=session");
    backendAvailable = true;
    currentUser = session.authenticated ? session.user : null;
    state = currentUser ? await loadServerState() : normalizeState(null);
  } catch {
    backendAvailable = false;
    currentUser = loadSessionUser();
    state = currentUser ? loadState(currentUser.id) : normalizeState(null);
  }

  els.weekDate.value = toISO(new Date());
  render();

  if (authError) {
    setAuthMessage(authError);
  }
  if (authSuccess) {
    showToast("Ingelogd");
  }
  if (authError || authSuccess) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

els.authTabs.forEach((button) => {
  button.addEventListener("click", () => {
    authMode = button.dataset.authMode;
    setAuthMessage("");
    renderAuth();
  });
});

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await loginPasswordAccount();
});

els.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await registerPasswordAccount();
});

els.sendRegisterCode.addEventListener("click", sendRegistrationCode);
[els.registerUsername, els.registerEmail].forEach((input) => {
  input.addEventListener("input", resetRegistrationCodeWhenIdentityChanges);
});
els.logoutButton.addEventListener("click", logout);

els.mobileViewTabs.forEach((button) => {
  button.addEventListener("click", () => setMobileView(button.dataset.mobileView));
});

els.addWeek.addEventListener("click", () => {
  const source = els.weekDate.value ? parseISO(els.weekDate.value) : new Date();
  addWeekFromDate(source);
});

els.addCurrentWeek.addEventListener("click", () => addWeekFromDate(new Date()));

els.addNextWeek.addEventListener("click", () => {
  const next = addDays(startOfWeek(new Date()), 7);
  addWeekFromDate(next);
});

els.weekList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-week-id]");
  if (button) {
    setActiveWeek(button.dataset.weekId);
  }
});

els.dayTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-date]");
  if (button) {
    setSelectedDay(button.dataset.date);
  }
});

els.dayTabs.addEventListener("dragover", (event) => {
  if (!draggedTraining) return;
  const target = event.target.closest("[data-drop-date]");
  if (!target) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
});

els.dayTabs.addEventListener("dragenter", (event) => {
  if (!draggedTraining) return;
  const target = event.target.closest("[data-drop-date]");
  if (target) {
    target.classList.add("is-drop-target");
  }
});

els.dayTabs.addEventListener("dragleave", (event) => {
  const target = event.target.closest("[data-drop-date]");
  if (target && !target.contains(event.relatedTarget)) {
    target.classList.remove("is-drop-target");
  }
});

els.dayTabs.addEventListener("drop", (event) => {
  const target = event.target.closest("[data-drop-date]");
  if (!target) return;
  event.preventDefault();
  clearDropTargets();
  let payload = draggedTraining;
  try {
    payload = JSON.parse(event.dataTransfer.getData("application/json")) || draggedTraining;
  } catch {
    payload = draggedTraining;
  }
  draggedTraining = null;
  if (payload) {
    moveDraggedTraining(payload, target.dataset.dropDate);
  }
});

els.dayItems.addEventListener("dragstart", (event) => {
  if (event.target.closest("button, input, textarea, label")) {
    event.preventDefault();
    return;
  }

  draggedTraining = getTrainingPayloadFromElement(event.target);
  if (!draggedTraining) return;

  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("application/json", JSON.stringify(draggedTraining));
  event.dataTransfer.setData("text/plain", "training");
});

els.dayItems.addEventListener("dragend", () => {
  draggedTraining = null;
  clearDropTargets();
});

els.dayItems.addEventListener("mousedown", (event) => {
  if (event.button !== 0 || event.target.closest("button, input, textarea, label")) return;
  const payload = getTrainingPayloadFromElement(event.target);
  if (!payload) return;
  pointerTraining = {
    payload,
    startX: event.clientX,
    startY: event.clientY,
    active: false
  };
});

document.addEventListener("mousemove", (event) => {
  if (!pointerTraining) return;
  const distance = Math.hypot(event.clientX - pointerTraining.startX, event.clientY - pointerTraining.startY);
  if (distance < 8 && !pointerTraining.active) return;
  pointerTraining.active = true;
  document.body.classList.add("is-dragging-training");
  highlightDropTargetAt(event.clientX, event.clientY);
  event.preventDefault();
});

document.addEventListener("mouseup", (event) => {
  if (!pointerTraining) return;
  const pointerPayload = pointerTraining.payload;
  const wasActive = pointerTraining.active;
  const target = wasActive ? highlightDropTargetAt(event.clientX, event.clientY) : null;
  pointerTraining = null;
  document.body.classList.remove("is-dragging-training");
  clearDropTargets();

  if (wasActive) {
    event.preventDefault();
    if (target) {
      moveDraggedTraining(pointerPayload, target.dataset.dropDate);
    }
  }
});

els.exerciseBoxes.addEventListener("input", (event) => {
  const searchInput = event.target.closest("[data-search]");
  if (!searchInput) return;
  searchByBox[searchInput.dataset.search] = searchInput.value;
  renderExerciseBoxes();
  const replacement = document.querySelector(`[data-search="${searchInput.dataset.search}"]`);
  if (replacement) {
    replacement.focus();
    replacement.setSelectionRange(replacement.value.length, replacement.value.length);
  }
});

els.exerciseBoxes.addEventListener("click", (event) => {
  const option = event.target.closest("[data-option]");
  if (option) {
    const boxId = option.dataset.option;
    const exercise = option.dataset.exercise;
    selectedByBox[boxId] = selectedByBox[boxId] || new Set();
    if (selectedByBox[boxId].has(exercise)) {
      selectedByBox[boxId].delete(exercise);
    } else {
      selectedByBox[boxId].add(exercise);
    }
    renderExerciseBoxes();
    return;
  }

  const action = event.target.closest("[data-box-action]");
  if (!action) return;
  const boxId = action.dataset.boxId;
  if (action.dataset.boxAction === "minimum") {
    addMinimumSession(boxId);
  } else {
    addSelectedExercises(boxId, action.dataset.boxAction);
  }
});

els.dayItems.addEventListener("change", (event) => {
  if (!event.target.matches("[data-action='toggle-done']")) return;
  const row = event.target.closest("[data-item-id]");
  const day = getSelectedDay();
  const item = day.items.find((entry) => entry.id === row.dataset.itemId);
  if (!item) return;
  item.done = event.target.checked;
  item.doneAt = item.done ? (item.doneAt || new Date().toISOString()) : null;
  saveState();
  render();
});

els.dayItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.dataset.action === "toggle-done") return;
  const row = button.closest("[data-item-id]");
  const day = getSelectedDay();
  const itemIndex = day.items.findIndex((entry) => entry.id === row.dataset.itemId);
  if (itemIndex === -1) return;

  if (button.dataset.action === "remove") {
    day.items.splice(itemIndex, 1);
  }
  if (button.dataset.action === "toggle-planned") {
    day.items[itemIndex].planned = !day.items[itemIndex].planned;
  }
  saveState();
  render();
});

els.dayNote.addEventListener("input", () => {
  getSelectedDay().note = els.dayNote.value;
  saveState();
});

els.markDayDone.addEventListener("click", markDayDone);
els.clearDay.addEventListener("click", clearDay);
els.smartPlan.addEventListener("click", applySmartPlan);
els.clearWeek.addEventListener("click", clearWeek);
els.printWeek.addEventListener("click", () => window.print());
els.exportData.addEventListener("click", exportData);

initializeApp();
