import type { StainId } from '../data';
import { STAINS } from './stains';

// Floods the window with a stain, or washes it back to paper, from one point.
// The layer of discs, the page text and the drawings all follow the same
// front, so everything changes colour where the edge passes.

const FLOOD_MS = 620;
const FADE_MS = 120;
const POWER = 1.9; // quick out of the pointer, calm at the edges
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const spread = (u: number) => 1 - (1 - u) ** POWER;
const arrival = (share: number) => 1 - (1 - share) ** (1 / POWER);

export type Ground = StainId | null; // null: plain paper
export interface Pour {
  ground: Ground;
  x: number;
  y: number;
  reach: number; // radius that covers the window
  t0: number;
  disc?: HTMLElement;
}

// Oldest first. The last one to finish covers all before it.
let pours: Pour[] = [{ ground: null, x: 0, y: 0, reach: 0, t0: -Infinity }];
const listeners = new Set<() => void>();

export const radius = (p: Pour, now: number) =>
  p.t0 === -Infinity ? Infinity : p.reach * spread(Math.min(1, Math.max(0, (now - p.t0) / FLOOD_MS)));
export const layers = () => pours;
export const spreading = () => pours.length > 1;
export function onPour(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

// Pieces of text that turn as one when the front reaches them.
const TEXT =
  '.side-name > *, .side-role, .index > a, .index li, .side-reach > *, .drawing pre, .keys li, ' +
  '#home > .stain, .entry-text > *, .tools > *, figcaption, .after > *, .part';

const TOKENS = ['ink', 'quiet', 'accent'] as const;

/** Set the page's text colours for a ground. */
function dress(home: HTMLElement, ground: Ground) {
  for (const token of TOKENS) {
    if (ground) home.style.setProperty(`--${token}`, STAINS[ground][token]);
    else home.style.removeProperty(`--${token}`);
  }
  if (ground) home.dataset.ground = STAINS[ground].night ? 'night' : 'day';
  else delete home.dataset.ground;
}

export function pour(home: HTMLElement, ground: Ground, x: number, y: number) {
  const last = pours[pours.length - 1];
  if (last.ground === ground) return;
  const layer = home.querySelector<HTMLElement>('.flood')!;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const disc = document.createElement('div');
  disc.style.background = ground ? STAINS[ground].ground : 'var(--paper)';
  layer.append(disc);
  const next: Pour = {
    ground, x, y,
    reach: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 2,
    t0: Number(document.timeline.currentTime ?? performance.now()),
    disc,
  };

  if (reduced.matches) {
    pours.forEach((p) => p.disc?.remove());
    pours = [{ ...next, t0: -Infinity }];
  } else {
    pours.push(next);
    const steps = 20;
    const flow = disc.animate(
      Array.from({ length: steps + 1 }, (_, i) => ({
        clipPath: `circle(${next.reach * spread(i / steps)}px at ${x}px ${y}px)`,
      })),
      { duration: FLOOD_MS, fill: 'both' },
    );
    flow.startTime = next.t0;
    flow.onfinish = () => {
      const i = pours.indexOf(next);
      if (i < 0) return;
      flow.cancel(); // the disc now covers the window
      pours.slice(0, i).forEach((p) => p.disc?.remove());
      pours = pours.slice(i);
      next.t0 = -Infinity;
      // A later change of theme must not wait for a front that has passed.
      home.querySelectorAll<HTMLElement>(TEXT).forEach((el) => el.style.removeProperty('--wait'));
      listeners.forEach((l) => l());
    };
    // Each piece of text waits for the front to reach its middle.
    for (const el of home.querySelectorAll<HTMLElement>(TEXT)) {
      const r = el.getBoundingClientRect();
      const px = Math.min(W, Math.max(0, r.left + r.width / 2));
      const py = Math.min(H, Math.max(0, r.top + r.height / 2));
      const share = Math.min(1, Math.hypot(px - x, py - y) / next.reach);
      el.style.setProperty('--wait', `${Math.max(0, arrival(share) * FLOOD_MS - FADE_MS / 2)}ms`);
    }
  }
  dress(home, ground);
  listeners.forEach((l) => l());
}

/** Back to paper at once, for leaving the page. */
export function drain() {
  pours.forEach((p) => p.disc?.remove());
  pours = [{ ground: null, x: 0, y: 0, reach: 0, t0: -Infinity }];
}
