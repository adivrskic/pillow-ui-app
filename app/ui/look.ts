import { schemeFor, themeVars } from '@adivrskic/pillow/theme';
import { useSyncExternalStore } from 'react';

/** How the visitor has dressed the site. Kept in their browser and nowhere else. */
export interface Look {
  base?: string;
  accent?: string;
  light: number;
  depth: number;
  soft: number;
  intensity: number;
  radius: number;
  scheme: 'system' | 'light' | 'dark';
}

const KEY = 'pillow-look';
export const DEFAULT_LOOK: Look = { light: -45, depth: 1, soft: 1, intensity: 1, radius: 16, scheme: 'system' };

/** Runs before the first paint, so a saved look never flashes in. It only puts back what was worked out before. */
export const bootScript = `try{var s=JSON.parse(localStorage.getItem('${KEY}')||'null');if(s&&s.vars){var r=document.documentElement;for(var k in s.vars)if(/^--pw-[a-z]+$/.test(k))r.style.setProperty(k,s.vars[k]);if(s.attr)r.setAttribute('data-pw-scheme',s.attr)}}catch(e){}`;

let look = DEFAULT_LOOK;
const listeners = new Set<() => void>();

const schemeOf = (l: Look) => (l.base ? schemeFor(l.base) : l.scheme === 'system' ? undefined : l.scheme);

function varsOf(l: Look): Record<string, string> {
  const changed = Object.fromEntries(Object.entries(l).filter(([k, v]) => k !== 'scheme' && v !== DEFAULT_LOOK[k as keyof Look]));
  return themeVars(changed);
}

function paint(l: Look) {
  const root = document.documentElement;
  for (const name of ['base', 'accent', 'light', 'depth', 'soft', 'intensity', 'radius']) root.style.removeProperty(`--pw-${name}`);
  for (const [k, v] of Object.entries(varsOf(l))) root.style.setProperty(k, v);
  const scheme = schemeOf(l);
  if (scheme) root.setAttribute('data-pw-scheme', scheme);
  else root.removeAttribute('data-pw-scheme');
}

export function setLook(change: Partial<Look>) {
  look = { ...look, ...change };
  paint(look);
  listeners.forEach((l) => l());
  try {
    localStorage.setItem(KEY, JSON.stringify({ look, vars: varsOf(look), attr: schemeOf(look) }));
  } catch {
    // Private windows may refuse. The look still applies until the page is left.
  }
}

export const resetLook = () => setLook({ ...DEFAULT_LOOK, base: undefined, accent: undefined, scheme: look.scheme });

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { look?: Partial<Look> } | null;
    if (!saved?.look) return;
    look = { ...DEFAULT_LOOK, ...saved.look };
    paint(look);
    listeners.forEach((l) => l());
  } catch {
    // A look that can't be read is the same as none.
  }
}

/** Picks up what was saved once the page is interactive, and what other tabs change after that. */
export function followLook() {
  readSaved();
  const other = (event: StorageEvent) => {
    if (event.key === KEY) readSaved();
  };
  window.addEventListener('storage', other);
  return () => window.removeEventListener('storage', other);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useLook = () => useSyncExternalStore(subscribe, () => look, () => DEFAULT_LOOK);

const watchScheme = (listener: () => void) => {
  const query = matchMedia('(prefers-color-scheme: dark)');
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

/** The look with the colors that are really on screen, whether they were picked or come from the system. */
export function useShownLook(): Look & { base: string; accent: string } {
  const look = useLook();
  const systemDark = useSyncExternalStore(watchScheme, () => matchMedia('(prefers-color-scheme: dark)').matches, () => false);
  const dark = look.base ? schemeFor(look.base) === 'dark' : look.scheme === 'system' ? systemDark : look.scheme === 'dark';
  return { ...look, base: look.base ?? (dark ? '#28233f' : '#e4ddf7'), accent: look.accent ?? (dark ? '#b8a0ff' : '#6a41d8') };
}

/** Switches between light and dark from whatever is showing now. A picked base color is put away. */
export function toggleScheme() {
  const now = schemeOf(look) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  setLook({ scheme: now === 'dark' ? 'light' : 'dark', base: undefined, accent: undefined });
}
