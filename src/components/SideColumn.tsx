import { useEffect } from 'react';
import { profile, projects, siteCopy } from '../data';
import { toggleTheme, useIsDark } from '../lib/theme';
import { spot, type Drop } from './AsciiDrawing';

export const sections = [
  { id: 'publications', label: siteCopy.nav.papers },
  { id: 'cv', label: siteCopy.nav.experience },
  { id: 'about', label: siteCopy.nav.about },
  { id: 'contact', label: siteCopy.nav.contact },
];

/**
 * Name, role and the index of the page. On a wide window it stays at the left;
 * on a phone it is the top of the page. Pointing at a project shows its colour,
 * and on the first screen its drawing too; choosing it keeps the colour on the
 * way down.
 */
export default function SideColumn({
  current,
  onPoint,
  onChoose,
  onTheme,
}: {
  current: string | null;
  onPoint: (id: string | null, at?: Drop) => void;
  onChoose: (id: string, at: Drop) => void;
  onTheme: (at: Drop) => void;
}) {
  const dark = useIsDark();
  // A pointer left resting on the index must not colour the rest of the page.
  useEffect(() => onPoint(null), [current, onPoint]);
  const mark = (id: string) => (current === id ? 'true' : undefined);

  return (
    <header className="side">
      <div className="side-name">
        <h1>{profile.name}</h1>
        <button
          type="button"
          onClick={(e) => {
            toggleTheme();
            onTheme(spot(e)); // the new paper would stay hidden under a stain
          }}
        >
          {dark ? siteCopy.toLight : siteCopy.toDark}
        </button>
      </div>
      <p className="quiet side-role">{profile.role}</p>

      <nav aria-label="On this page" className="index">
        <a href="#projects" className="index-work">
          {siteCopy.nav.work}
        </a>
        {/* Left as a whole, so that moving from line to line never passes paper. */}
        <ul className="index-projects" onPointerLeave={(e) => onPoint(null, { x: e.clientX, y: e.clientY })}>
          {projects.map((p) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                aria-current={mark(p.id)}
                onPointerEnter={(e) =>
                  e.pointerType === 'mouse' && onPoint(p.id, { x: e.clientX, y: e.clientY })
                }
                onFocus={(e) => {
                  if (!e.currentTarget.matches(':focus-visible')) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  onPoint(p.id, { x: r.left, y: r.top + r.height / 2 });
                }}
                onBlur={() => onPoint(null)}
                onClick={(e) => onChoose(p.id, spot(e))}
              >
                {p.shortTitle ?? p.title}
              </a>
            </li>
          ))}
        </ul>
        <ul>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={mark(id)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <p className="side-reach">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.cvUrl} download="Hojae-Lee-CV.pdf">
          CV
        </a>
      </p>
    </header>
  );
}
