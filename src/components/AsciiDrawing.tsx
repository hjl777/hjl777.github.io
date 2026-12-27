import { useEffect, useRef, type MouseEvent } from 'react';
import { drawings, siteCopy, type DrawingId, type StainId } from '../data';
import { STAINS } from '../ascii/stains';
import stills from '../ascii/stills.json';
import type { Handle } from '../ascii/stage';

interface Still {
  c: number;
  r: number;
  light: string;
  dark: string;
}

/** A text still; runs between \x01 and \x02 are set in the artery colour. */
export function AsciiText({ still, theme }: { still: Still; theme: 'light' | 'dark' }) {
  return (
    <pre
      aria-hidden="true"
      className={`only-${theme}`}
      style={{ '--c': still.c, '--r': still.r } as React.CSSProperties}
    >
      {still[theme]
        .split(/(\x01[^\x02]*\x02)/)
        .map((run, i) => (run.startsWith('\x01') ? <i key={i}>{run.slice(1, -1)}</i> : run))}
    </pre>
  );
}

/** Where on the window a stain lands. */
export interface Drop {
  x: number;
  y: number;
}

/** Where a press landed; one from the keyboard starts at the element itself. */
export function spot(e: MouseEvent<HTMLElement>): Drop {
  if (e.detail) return { x: e.clientX, y: e.clientY };
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + 6, y: r.top + r.height / 2 };
}

/** Stains the page from a real button, so it works from the keyboard too. */
export function StainButton({
  stain,
  on,
  name,
  onStain,
}: {
  stain: StainId;
  on: boolean;
  name: string;
  onStain: (at: Drop) => void;
}) {
  const label = on ? siteCopy.wash : siteCopy.stain;
  return (
    <button
      type="button"
      className="stain"
      aria-label={`${label}: ${name}`}
      onClick={(e) => onStain(spot(e))}
    >
      <i style={{ background: on ? 'var(--paper)' : STAINS[stain].ground }} />
      {label}
    </button>
  );
}

// The pointer over a drawing carries the colour a press would leave.
const cursor = (fill: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><circle cx="14" cy="14" r="11" fill="${fill}" stroke="#fff" stroke-width="2"/><circle cx="14" cy="14" r="12.5" fill="none" stroke="#14171a"/></svg>`,
  )}") 14 14, pointer`;

/**
 * One drawing in characters with its keywords around it. The still is shown
 * first; src/ascii/stage.ts takes over with the live version when it can.
 */
export default function AsciiDrawing({
  form,
  stain,
  on,
  onStain,
  keywords = [],
  first = false,
}: {
  form: DrawingId;
  stain: StainId;
  on: boolean; // the page is already this drawing's colour
  onStain: (at: Drop) => void;
  keywords?: string[];
  first?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  const wanted = useRef(form);
  const press = useRef<(Drop & { moved: boolean }) | null>(null);
  const words = keywords.join('|');

  useEffect(() => {
    let gone = false;
    const el = ref.current;
    if (!el) return;
    import('../ascii/stage')
      .then(async (stage) => {
        if (gone) return;
        const attached = await stage.attach(el, wanted.current, stain, { first });
        if (gone) return attached?.detach();
        handle.current = attached;
        attached?.show(wanted.current);
      })
      .catch(() => {
        // No live drawing: the still and the keyword list are already there.
      });
    return () => {
      gone = true;
      handle.current?.detach();
      handle.current = null;
    };
  }, [first, stain]);

  useEffect(() => {
    wanted.current = form;
    handle.current?.show(form);
  }, [form, words]);

  return (
    <div
      ref={ref}
      className={first ? 'drawing drawing-first' : 'drawing'}
      data-form={form}
      style={{ '--drop': cursor(on ? '#fff' : STAINS[stain].ground) } as React.CSSProperties}
      onPointerDown={(e) => {
        press.current = e.button ? null : { x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) p.moved = true;
      }}
      onClick={(e) => {
        // A press stains the page; a drag only turned the drawing.
        if (press.current && !press.current.moved) onStain({ x: e.clientX, y: e.clientY });
        press.current = null;
      }}
    >
      <div role="img" aria-label={drawings[form]} className="drawing-art">
        <AsciiText still={stills[form]} theme="light" />
        <AsciiText still={stills[form]} theme="dark" />
        <canvas />
      </div>
      {keywords.length > 0 && (
        <ul className="keys" aria-label={siteCopy.keywordsLabel}>
          {keywords.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
