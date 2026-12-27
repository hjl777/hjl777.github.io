import { useSyncExternalStore } from 'react';

// html.dark is the one source of truth. index.html sets it before first paint
// from the saved choice, or from the system setting when nothing was chosen.
const KEY = 'theme-choice';
const EVENT = 'themechange';

export const isDark = () => document.documentElement.classList.contains('dark');

function apply(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  window.dispatchEvent(new Event(EVENT));
}

export function toggleTheme() {
  const dark = !isDark();
  apply(dark);
  try {
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}

/** Follow the system setting until the reader chooses for themselves. */
export function initTheme() {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      // No saved choice can exist.
    }
    apply(e.matches);
  });
}

export function onThemeChange(listener: () => void) {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

export const useIsDark = () => useSyncExternalStore(onThemeChange, isDark);
