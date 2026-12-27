import { useEffect, useRef } from 'react';
import { drawings, siteCopy, type DrawingId } from '../data';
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

/**
 * One drawing in characters with its keywords around it. The still is shown
 * first; src/ascii/stage.ts takes over with the live version when it can.
 */
export default function AsciiDrawing({
  form,
  keywords = [],
  first = false,
}: {
  form: DrawingId;
  keywords?: string[];
  first?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  const wanted = useRef(form);
  const words = keywords.join('|');

  useEffect(() => {
    let gone = false;
    const el = ref.current;
    if (!el) return;
    import('../ascii/stage')
      .then(async (stage) => {
        if (gone) return;
        const attached = await stage.attach(el, wanted.current, { first });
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
  }, [first]);

  useEffect(() => {
    wanted.current = form;
    handle.current?.show(form);
  }, [form, words]);

  return (
    <div ref={ref} className={first ? 'drawing drawing-first' : 'drawing'} data-form={form}>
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
