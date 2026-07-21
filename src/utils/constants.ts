// Application Constants

export const APP_NAME = 'ZomerFit Planner';
export const API_BASE = 'api';
export const STORAGE_KEY = 'zomerfit-planner-state-v2';
export const AUTH_STORAGE_KEY = 'zomerfit-planner-auth-v2';
export const SESSION_STORAGE_KEY = 'zomerfit-planner-session-v2';
export const LEGACY_STORAGE_KEY = 'zomerschema-op-state-v1';
export const LEGACY_AUTH_STORAGE_KEY = 'zomerschema-op-auth-v1';
export const LEGACY_SESSION_STORAGE_KEY = 'zomerschema-op-session-v1';

// Box definitions
export const boxes: ExerciseBox[] = [
  {
    id: 'buik',
    title: 'Buikoefeningen',
    color: '#0f766e',
    target: { sessions: 2, minimum: 3, label: '2x per week, 3 oefeningen' },
    exercises: [
      '30x russian twists',
      '30x wisselende knipmessen (rechts/links)',
      '20x dead bug',
      '30x korte situps',
      '30x tenen tikken',
      '60 sec. kommetje houden (armen naast de oren)',
      '30x benen laten zakken terwijl je op je rug ligt (onderrug moet op de grond blijven!)',
    ],
  },
  {
    id: 'armen',
    title: 'Armoefeningen',
    color: '#2563eb',
    target: { sessions: 2, minimum: 3, label: '2x per week, 3 oefeningen' },
    exercises: [
      '20x normaal pompen',
      '12 burpees met pompen',
      '30x smal pompen (mag op knieën)',
      '30x van pomphouding naar plank en terug (niet teveel schudden, poep/bekken stilhouden)',
      '20x pompen in handstand (tegen muur)',
      '20x triceps dips',
    ],
  },
  {
    id: 'benen',
    title: 'Beenoefeningen',
    color: '#c76a12',
    target: { sessions: 2, minimum: 3, label: '2x per week, 3 oefeningen' },
    exercises: [
      '20x burpees',
      '40x lunges (20x elke kant)',
      '40 sec. squat aanhouden',
      '30x squat jump',
      '20x op en af verhoog springen (afspringen = hurksprong tot hurkzit)',
      '40 sec. hondje houden met gestrekt been + 20x heffen (oefeningen na elkaar)',
      '20x naar kaars rollen en op 1 been recht komen (10x elke kant)',
      '30x pistol squats (15x elke kant)',
      '60 sec. tegen de muur zitten',
    ],
  },
  {
    id: 'rug',
    title: 'Rugoefeningen',
    color: '#2f7d32',
    target: { sessions: 2, minimum: 3, label: '2x per week, 3 oefeningen' },
    exercises: [
      '60 sec. voeten en armen gelijktijdig aanhouden, hoofd op de grond',
      '30x armen heffen, hoofd op de grond',
      '30x benen heffen, hoofd op de grond',
      '30 sec. benen aanhouden (zo hoog mogelijk)',
      '30 sec. armen aanhouden in buiklig, hoofd op de grond (armen zijn schouderhoogte)',
      '30x armen heffen, in buiklig, hoofd op de grond (armen zijn schouderhoogte)',
      '20x armen van beneden naar boven brengen, in buiklig',
    ],
  },
  {
    id: 'vormspanning',
    title: 'Vormspanning',
    color: '#6d5dd3',
    target: { sessions: 1, minimum: 3, label: '1x per week, 3 oefeningen' },
    exercises: [
      '60 sec. pomphouding staan op ellebogen',
      '30 sec. pomphouding staan terwijl je linkerbeen en rechterarm lost',
      '30 sec. pomphouding staan terwijl je rechterbeen en linkerarm lost',
      '30 sec. pomphouding linkerkant',
      '30 sec. pomphouding rechterkant',
      '20x van pomphouding op de ellebogen naar pomphouding op de handen stappen (elke kant 10x)',
      '1 mat pomphouding wandelen (met sliders of iets anders glad)',
      '20x bridge en bekken laten zakken (niet in de rug!)',
      '20x bekken naar omhoog duwen als je in bridge staat met 1 been omhoog (10 x elke kant)',
    ],
  },
  {
    id: 'handstand',
    title: 'Handstandscholing',
    color: '#be123c',
    target: { sessions: 1, minimum: 3, label: '1x per week, 3 oefeningen' },
    exercises: [
      '40 sec. handstand staan met buik tegen de muur',
      '20x handstand met buik naar muur staan (niet tegen de muur) en 1 been tegen muur laten botsen + terug naar handstand brengen (10x elke kant)',
      '2 matten handstand wandelen',
      '30 sec. in hoekje op verhoog staan (voeten op verhoog, benen gestrekt en poep boven schouders)',
      '20 sec. in hoekje op verhoog staan en rechterbeen omhoog houden',
      '20 sec. in hoekje op verhoog staan en linkerbeen omhoog houden',
      '5x in hoekje op verhoog staan met linkerbeen omhoog en rechterbeen bij linkerbeen brengen',
      '5x in hoekje op verhoog staan met rechterbeen omhoog en linkerbeen bij rechterbeen brengen',
    ],
  },
  {
    id: 'lenigheid',
    title: 'Lenigheid',
    color: '#0e7490',
    target: { sessions: 2, all: true, label: '2x per week, alle oefeningen' },
    exercises: [
      'Warm je goed op!!',
      '10x elk been voorwaarts zwaaien',
      '10x elk been zijwaarts zwaaien',
      '10x elk been naald zwaaien',
      '10x op en neer gaan in spreidzit + 40sec blijven liggen',
      '5x doorzwemmen',
      '1 minuut elke kant spagaat (waarvan 30sec handen los)',
      '1 minuut lateraal',
      '2x 30 seconden goede kant spagaat op een verhoogje',
      '2x 30 seconden lateraal op een verhoogje',
      'Rug losmaken',
      '3x naar brug vallen en rechtkomen',
      '3x naar brug vallen en overzwaaien',
    ],
  },
];

// Derived constants
export const boxById: Record<string, ExerciseBox> = Object.fromEntries(
  boxes.map((box) => [box.id, box])
);

// Date formatters
export const dateFormatter = new Intl.DateTimeFormat('nl-BE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export const shortDateFormatter = new Intl.DateTimeFormat('nl-BE', {
  day: 'numeric',
  month: 'long',
});

export const dayFormatter = new Intl.DateTimeFormat('nl-BE', { weekday: 'long' });

export const fullDayFormatter = new Intl.DateTimeFormat('nl-BE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
