// ZomerFit Planner - Main Application
// This file imports the TypeScript-compiled app module

import { initializeApp } from './app.ts';

// Initialize the application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
