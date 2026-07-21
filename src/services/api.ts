// API Service for ZomerFit Planner

import { ApiResponse, User, AppState } from '../types';
import { API_BASE } from '../utils/constants';

// ============================================
// API Configuration
// ============================================

let backendAvailable = false;

export function setBackendAvailable(available: boolean): void {
  backendAvailable = available;
}

export function isBackendAvailable(): boolean {
  return backendAvailable;
}

// ============================================
// API Request Helper
// ============================================

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}/${path}`, {
    method: options.method || 'GET',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Server-API is niet beschikbaar.');
  }

  const data: ApiResponse<T> = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Serveractie mislukt.');
  }
  
  if (data.error) {
    throw new Error(data.error);
  }
  
  return data.data as T;
}

// ============================================
// Auth API Calls
// ============================================

export interface LoginResponse {
  user: User;
  message?: string;
}

export interface RegisterResponse {
  user: User;
  message?: string;
}

export interface CodeRequestResponse {
  message: string;
}

export interface SessionResponse {
  authenticated: boolean;
  user?: User;
}

export async function checkSession(): Promise<SessionResponse> {
  return apiRequest<SessionResponse>('auth.php?action=session');
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('auth.php?action=login', {
    method: 'POST',
    body: { username, password },
  });
}

export async function requestVerificationCode(
  username: string,
  email: string
): Promise<CodeRequestResponse> {
  return apiRequest<CodeRequestResponse>('auth.php?action=request-code', {
    method: 'POST',
    body: { username, email },
  });
}

export async function register(
  username: string,
  email: string,
  password: string,
  code: string
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>('auth.php?action=register', {
    method: 'POST',
    body: { username, email, password, code },
  });
}

export async function logout(): Promise<void> {
  await apiRequest('auth.php?action=logout', { method: 'POST' });
}

// ============================================
// State API Calls
// ============================================

export async function loadServerState(): Promise<AppState> {
  const data = await apiRequest<{ state: AppState }>('planning.php');
  return data.state;
}

export async function saveServerState(state: AppState): Promise<void> {
  await apiRequest('planning.php', {
    method: 'POST',
    body: { state },
  });
}

// ============================================
// State Sync Management
// ============================================

let stateSaveTimer: ReturnType<typeof setTimeout> | null = null;
let stateSaveQueue: AppState[] = [];

function processQueue(): void {
  if (stateSaveQueue.length === 0) return;
  
  const stateToSave = stateSaveQueue[stateSaveQueue.length - 1];
  stateSaveQueue = [];
  
  saveServerState(stateToSave).catch((error) => {
    console.error('Failed to sync state:', error);
    // Retry after delay
    stateSaveTimer = setTimeout(processQueue, 2000);
  });
}

export function persistServerStateSoon(state: AppState): void {
  if (stateSaveTimer) clearTimeout(stateSaveTimer);
  stateSaveQueue.push(state);
  stateSaveTimer = setTimeout(processQueue, 350);
}

export async function persistServerStateNow(state: AppState): Promise<void> {
  if (stateSaveTimer) {
    clearTimeout(stateSaveTimer);
    stateSaveTimer = null;
  }
  stateSaveQueue = [state];
  await processQueue();
}

export function cancelPendingSync(): void {
  if (stateSaveTimer) {
    clearTimeout(stateSaveTimer);
    stateSaveTimer = null;
  }
  stateSaveQueue = [];
}
