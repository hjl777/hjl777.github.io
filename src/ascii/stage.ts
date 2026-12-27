import type { DrawingId, StainId } from '../data';
import { isDark, onThemeChange } from '../lib/theme';
import { createEngine, FACE, type Engine, type Leader } from './engine';
import { layers, onPour, radius, spreading } from './flood';
import { CORNERS, FORMS, SLOTS, type Form } from './forms';
import { flooded, tinted } from './stains';

// Drives every ASCII drawing on the page. Loaded after the first text is on
// screen; until then, and wherever WebGL2 is missing, the text stills stay.
// It draws only what is in view and stops as soon as nothing is moving.

const SET_MS = 640;
const LEAD_MS = 320;
const DYE_MS = 900;
const START_YAW = -0.42; // drawings arrive a little turned, then settle
const NARROW = 800;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

interface Labels {
  leaders: Omit<Leader, 'length'>[];
  blanks: [number, number, number, number][];
  // Share of the plate, on each axis, left for the drawing.
  roomX: number;
  roomY: number;
}
const NO_LABELS: Labels = { leaders: [], blanks: [], roomX: 1, roomY: 1 };
/** Half the height of the view, in model units, that keeps a form in its room. */
const viewHeight = (f: Form, aspect: number, room: { roomX: number; roomY: number }) =>
  Math.max(f.h / room.roomY, f.w / (aspect * room.roomX)) * 1.04;

interface Plate {
  el: HTMLElement;
  cv: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  form: DrawingId;
  stain: StainId; // tints the drawing while the page is paper
  labels: Labels;
  morph: { to: DrawingId; labels: Labels; t0: number } | null;
  want: DrawingId;
  yaw: number;
  pitch: number;
  spin: number;
  set: number;
  setFrom: number | null;
  lead: number;
  leadFrom: number | null;
  dye: number;
  dyeFrom: number | null;
  settling: number | null; // seconds since the plate began turning to its rest pose
  inView: boolean;
  seen: boolean;
  drag: boolean;
  dirty: boolean;
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  px: number;
  dpr: number;
}

const plates = new Set<Plate>();
let engine: Engine | null = null;
let ready: Promise<Engine | null> | null = null;
let raf = 0;
let last = 0;
let half = false;

const kick = () => {
  if (engine && !raf && !document.hidden) raf = requestAnimationFrame(tick);
};
const redraw = () => {
  plates.forEach((p) => (p.dirty = true));
  kick();
};

function fit(p: Plate) {
  const r = p.el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const d = Math.min(window.devicePixelRatio || 1, 3);
  const s = (r.width < 560 ? 0.8 : 1) * d;
  p.dpr = d;
  p.cw = Math.max(4, Math.round(6 * s));
  p.ch = Math.max(7, Math.round(11 * s));
  p.px = 10 * s;
  p.cols = Math.max(20, Math.floor((r.width * d) / p.cw));
  p.rows = Math.max(14, Math.floor((r.height * d) / p.ch));
  p.cv.style.width = `${(p.cols * p.cw) / d}px`;
  p.cv.style.height = `${(p.rows * p.ch) / d}px`;
  p.dirty = true;
}

/** Place the keywords around a form and work out where their lines start. */
function place(p: Plate, form: DrawingId): Labels {
  const items = [...p.el.querySelectorAll<HTMLElement>('.keys li')];
  if (!items.length || !p.cols) return NO_LABELS;
  const W = p.el.clientWidth;
  const H = p.el.clientHeight;
  // On a wide window the keywords keep to the drawing, not to the plate's edge.
  const span = Math.min(W, H * 1.5);
  const cw = p.cw / p.dpr;
  const ch = p.ch / p.dpr;
  const left0 = (W - p.cols * cw) / 2;
  const top0 = (H - p.rows * ch) / 2;
  const slots = W < NARROW ? CORNERS : SLOTS[form];
  const shown = items.slice(0, slots.length);
  const across = ({ run }: (typeof slots)[number]) => run === 'left' || run === 'right';
  let marginX = 0;
  let marginY = 0;
  shown.forEach((li, i) => {
    if (across(slots[i])) marginX = Math.max(marginX, li.offsetWidth * 0.62);
    else marginY = Math.max(marginY, li.offsetHeight + 30);
  });
  const room = { roomX: (span - 2 * marginX) / W, roomY: 1 - (2 * marginY) / H };
  // The drawing can end up smaller than the plate. Draw the keywords in with it,
  // so that every line still has something to meet.
  const f = FORMS[form];
  const h0 = viewHeight(f, W / H, room);
  const tall = Math.min(1, (f.h * 1.04) / h0);
  const wide = Math.min(1, (f.w * 1.04 * H) / (h0 * W));
  const blanks: Labels['blanks'] = [];
  const leaders = shown.map((li, i) => {
    const slot = slots[i];
    const w = li.offsetWidth;
    const h = li.offsetHeight;
    // Corner keywords share a row in pairs: 0 with 1, 2 with 3.
    const pair = w + (shown[i ^ 1]?.offsetWidth ?? 0) + 12;
    const row0 = slots === CORNERS ? Math.min(W, Math.max(W * wide * 0.84, pair)) : span;
    const x = (W - row0) / 2 + slot.x * (row0 - w);
    // On the narrowest phones two long words share a row: step the second in.
    const crowded = W < NARROW && i % 2 === 1 && items[i - 1].offsetWidth + w > W;
    const down = across(slot) ? 0.5 + (slot.y - 0.5) * tall : slot.y;
    const y = down * (H - h) + (crowded ? (slot.run === 'down' ? h : -h) : 0);
    li.style.transform = `translate(${x}px, ${y}px)`;
    const col = (px: number) => (px - left0) / cw;
    const row = (py: number) => (py - top0) / ch;
    const reach = Math.floor(w / 2 / cw) - 1;
    blanks.push([Math.floor(col(x)), Math.floor(row(y)), Math.ceil(col(x + w)), Math.ceil(row(y + h))]);
    switch (slot.run) {
      case 'right':
        return { col: Math.ceil(col(x + w + 6)), row: Math.floor(row(y + h / 2)), dx: 1, dy: 0, reach: 0 };
      case 'left':
        return { col: Math.floor(col(x - 6)) - 1, row: Math.floor(row(y + h / 2)), dx: -1, dy: 0, reach: 0 };
      case 'down':
        return { col: Math.floor(col(x + w / 2)), row: Math.ceil(row(y + h)), dx: 0, dy: 1, reach };
      case 'up':
        return { col: Math.floor(col(x + w / 2)), row: Math.floor(row(y)) - 1, dx: 0, dy: -1, reach };
    }
  });
  return { leaders, blanks, ...room };
}

function draw(p: Plate, now: number) {
  if (!engine || !p.cols) return false;
  const a = FORMS[p.form];
  const b = p.morph ? FORMS[p.morph.to] : a;
  const t = p.morph ? ease(clamp((now - p.morph.t0) / SET_MS, 0, 1)) : 0;
  const aspect = (p.cols * p.cw) / (p.rows * p.ch);
  const h = lerp(
    viewHeight(a, aspect, p.labels),
    viewHeight(b, aspect, p.morph?.labels ?? p.labels),
    t,
  );
  // Floods reach the drawing in canvas pixels, from wherever they were poured.
  const box = spreading() ? p.cv.getBoundingClientRect() : null;
  const grounds = layers()
    .slice(-engine.grounds)
    .map((q, i) => ({
      tones: q.ground ? flooded(q.ground) : tinted(p.stain, isDark()),
      x: box ? (q.x - box.left) * p.dpr : 0,
      y: box ? (q.y - box.top) * p.dpr : 0,
      r: i ? radius(q, now) * p.dpr : Infinity,
    }));
  const drawn = engine.frame({
    a: p.form,
    b: p.morph?.to ?? p.form,
    mix: t,
    yaw: lerp(a.yaw, b.yaw, t) + p.yaw,
    pitch: lerp(a.pitch, b.pitch, t) + p.pitch,
    cols: p.cols,
    rows: p.rows,
    cw: p.cw,
    ch: p.ch,
    px: p.px,
    half: [h * aspect, h],
    cen: a.cen.map((q, i) => lerp(q, b.cen[i], t)),
    set: p.set,
    look: t > 0.5 ? b : a,
    grounds,
    dye: p.dye,
    blanks: p.lead > 0 ? p.labels.blanks : [],
    leaders: p.lead > 0 ? p.labels.leaders.map((l) => ({ ...l, length: p.lead })) : [],
  });
  if (!drawn) return false;
  const { width, height: high } = engine.cv;
  if (p.cv.width !== width || p.cv.height !== high) {
    p.cv.width = width;
    p.cv.height = high;
  }
  p.g.globalCompositeOperation = 'copy';
  p.g.drawImage(engine.cv, 0, 0);
  p.el.dataset.live = '';
  return true;
}

function tick(now: number) {
  raf = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  half = !half;
  let more = false;
  for (const p of plates) {
    if (!p.inView || !engine?.has(p.form)) continue; // show() wakes it on arrival
    let busy = false;
    if (spreading()) p.dirty = busy = true;
    if (p.seen && p.dye < 1) {
      p.dyeFrom ??= now;
      p.dye = reduced.matches ? 1 : Math.min(1, (now - p.dyeFrom) / DYE_MS);
      p.dirty = busy = true;
    }
    if (p.seen && p.set < 1) {
      p.setFrom ??= now;
      p.set = reduced.matches ? 1 : Math.min(1, (now - p.setFrom) / SET_MS);
      p.dirty = busy = true;
    }
    if (p.morph) {
      p.dirty = busy = true;
      if (!p.drag) {
        // Each form arrives facing front, however the last one was left.
        p.yaw *= Math.exp(-9 * dt);
        p.pitch *= Math.exp(-9 * dt);
      }
      if (now - p.morph.t0 >= SET_MS) {
        if (Math.abs(p.yaw) < 0.03) p.yaw = 0;

        p.form = p.morph.to;
        p.labels = p.morph.labels;
        p.morph = null;
        if (p.want !== p.form) void change(p);
      }
    }
    if (!p.morph && p.set === 1 && p.lead < 1 && p.labels.leaders.length) {
      p.leadFrom ??= now;
      p.lead = reduced.matches ? 1 : Math.min(1, (now - p.leadFrom) / LEAD_MS + 0.01);
      p.el.dataset.labelled = '';
      p.dirty = busy = true;
    }
    if (!p.drag) {
      // A flick coasts, then the tilt returns to level.
      if (Math.abs(p.spin) > 0.004) {
        p.yaw += p.spin * dt;
        p.spin *= Math.exp(-4.2 * dt);
        p.dirty = busy = true;
      } else p.spin = 0;
      if (Math.abs(p.pitch) > 0.002) {
        p.pitch *= Math.exp(-2.2 * dt);
        p.dirty = busy = true;
      } else if (p.pitch) {
        p.pitch = 0;
        p.dirty = true;
      }
      if (p.settling !== null && p.set === 1) {
        p.settling += dt;
        p.yaw = START_YAW * Math.exp(-p.settling / 2.4);
        if (p.yaw > -0.004) {
          p.yaw = 0;
          p.settling = null;
          p.dirty = true;
        } else {
          more = true; // slow enough to draw every other frame
          if (half) p.dirty = true;
        }
      }
    }
    if (p.dirty && draw(p, now)) p.dirty = false;
    if (busy || p.dirty) more = true;
  }
  if (more) kick();
}

/** Turn the plate's drawing into the wanted form. */
async function change(p: Plate) {
  if (!engine || p.morph) return;
  const to = p.want;
  p.lead = 0;
  p.leadFrom = null;
  p.labels = NO_LABELS; // the keywords have already changed
  delete p.el.dataset.labelled;
  if (to === p.form) {
    p.labels = place(p, to);
    p.dirty = true;
    kick();
    return;
  }
  try {
    await engine.load(to);
  } catch {
    // Keep the current drawing, with the new keywords around it.
    p.labels = place(p, p.form);
    p.dirty = true;
    kick();
    return;
  }
  if (p.want !== to || p.morph || p.form === to) return;
  p.settling = null;
  p.spin = 0;
  p.yaw = Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw)); // the short way round
  const labels = place(p, to);
  if (reduced.matches) {
    p.form = to;
    p.labels = labels;
    p.yaw = p.pitch = 0;
    p.dirty = true;
  } else {
    p.set = 1;
    p.morph = { to, labels, t0: performance.now() };
  }
  kick();
}

function watchContext(e: Engine) {
  e.cv.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      engine = null;
      plates.forEach((p) => {
        delete p.el.dataset.live;
        delete p.el.dataset.labelled;
      });
    },
    { once: true },
  );
  e.cv.addEventListener(
    'webglcontextrestored',
    () => {
      ready = null;
      plates.forEach((p) => {
        p.form = p.want;
        p.morph = null;
        p.labels = place(p, p.form);
        p.lead = 0;
        p.leadFrom = null;
      });
      void begin().then(() => plates.forEach((p) => p.inView && show(p)));
    },
    { once: true },
  );
}

function begin() {
  return (ready ??= (async () => {
    await document.fonts.load(`500 20px ${FACE}`);
    engine = createEngine();
    if (engine) watchContext(engine);
    return engine;
  })());
}

async function show(p: Plate) {
  try {
    await engine?.load(p.form);
    p.dirty = true;
    kick();
  } catch {
    // The volume did not arrive: the text still stays in place.
  }
}

const sizes = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    for (const p of plates) {
      if (p.el !== target) continue;
      fit(p);
      if (p.morph) p.morph.labels = place(p, p.morph.to);
      else if (p.want === p.form) p.labels = place(p, p.form);
    }
  }
  kick();
});
const find = (el: Element) => [...plates].find((p) => p.el === el);
// Draw only what is on screen, and fetch each form shortly before it is.
const near = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const p = find(e.target);
      if (!p) continue;
      p.inView = e.isIntersecting;
      if (p.inView) void show(p);
    }
  },
  { rootMargin: '400px' },
);
// Set the characters once, when a drawing becomes the one being read.
const reading = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const p = find(e.target);
      if (!p || !e.isIntersecting || p.seen) continue;
      p.seen = true;
      if (!reduced.matches && !p.drag && p.yaw === START_YAW) p.settling = 0;
      kick();
    }
  },
  { threshold: 0.42 },
);

onThemeChange(redraw);
onPour(redraw);
document.addEventListener('visibilitychange', () => {
  last = performance.now();
  kick();
});

function handle(p: Plate, signal: AbortSignal) {
  let x = 0;
  let y = 0;
  let t = 0;
  p.el.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button || !('live' in p.el.dataset)) return;
      p.drag = true;
      p.settling = null;
      p.spin = 0;
      x = e.clientX;
      y = e.clientY;
      t = e.timeStamp;
      p.el.setPointerCapture(e.pointerId);
      p.el.dataset.held = '';
    },
    { signal },
  );
  p.el.addEventListener(
    'pointermove',
    (e) => {
      if (!p.drag) return;
      const dx = (e.clientX - x) * 0.0075;
      p.yaw += dx;
      p.spin = lerp(p.spin, clamp(dx / Math.max(0.004, (e.timeStamp - t) / 1000), -5, 5), 0.45);
      if (e.pointerType === 'mouse') p.pitch = clamp(p.pitch + (e.clientY - y) * 0.005, -0.6, 0.6);
      x = e.clientX;
      y = e.clientY;
      t = e.timeStamp;
      p.dirty = true;
      kick();
    },
    { signal },
  );
  const release = (e: PointerEvent) => {
    if (!p.drag) return;
    p.drag = false;
    if (e.timeStamp - t > 90 || reduced.matches) p.spin = 0;
    if (reduced.matches) p.pitch = 0;
    p.dirty = true;
    delete p.el.dataset.held;
    kick();
  };
  p.el.addEventListener('pointerup', release, { signal });
  p.el.addEventListener('pointercancel', release, { signal });
}

export interface Handle {
  show: (form: DrawingId) => void;
  detach: () => void;
}

export async function attach(
  el: HTMLElement,
  form: DrawingId,
  stain: StainId,
  { first = false } = {},
): Promise<Handle | null> {
  const cv = el.querySelector('canvas');
  const g = cv?.getContext('2d');
  if (!cv || !g || !(await begin())) return null;
  const p: Plate = {
    el, cv, g, form, stain, want: form, labels: NO_LABELS, morph: null,
    yaw: reduced.matches ? 0 : START_YAW, pitch: 0, spin: 0,
    // The first drawing replaces its still at once; the others set themselves.
    set: first ? 1 : 0, setFrom: null, lead: 0, leadFrom: null,
    dye: 0, dyeFrom: null, settling: null, inView: false, seen: false, drag: false, dirty: true,
    cols: 0, rows: 0, cw: 6, ch: 11, px: 10, dpr: 1,
  };
  plates.add(p);
  const listeners = new AbortController();
  handle(p, listeners.signal);
  sizes.observe(el);
  near.observe(el);
  reading.observe(el);
  return {
    show(next) {
      p.want = next;
      void change(p);
    },
    detach() {
      listeners.abort();
      sizes.unobserve(el);
      near.unobserve(el);
      reading.unobserve(el);
      plates.delete(p);
      delete el.dataset.live;
      delete el.dataset.labelled;
    },
  };
}

/** Fetch forms ahead of time, one after another, while the page is idle. */
export async function preload(names: DrawingId[]) {
  const e = await begin();
  for (const name of names) {
    await new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r));
    await e?.load(name).catch(() => {});
  }
}
