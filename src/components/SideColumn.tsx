import { useEffect, useState } from 'react';
import { profile, projects, siteCopy } from '../data';
import { toggleTheme, useIsDark } from '../lib/theme';

const sections = [
  { id: 'publications', label: siteCopy.nav.papers },
  { id: 'cv', label: siteCopy.nav.experience },
  { id: 'about', label: siteCopy.nav.about },
  { id: 'contact', label: siteCopy.nav.contact },
];

/** The entry crossing the middle of the window, or null above the first one. */
function useCurrent() {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setCurrent((was) => (isIntersecting ? target.id : was === target.id ? null : was));
        }
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    [...projects, ...sections].forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return current;
}

/**
 * Name, role and the index of the page. On a wide window it stays at the left;
 * on a phone it is the top of the page. Pointing at a project shows that
 * project's drawing on the first screen.
 */
export default function SideColumn({ onPoint }: { onPoint: (id: string | null) => void }) {
  const current = useCurrent();
  const dark = useIsDark();
  const mark = (id: string) => (current === id ? 'true' : undefined);

  return (
    <header className="side">
      <div className="side-name">
        <h1>{profile.name}</h1>
        <button type="button" onClick={toggleTheme}>
          {dark ? siteCopy.toLight : siteCopy.toDark}
        </button>
      </div>
      <p className="quiet side-role">{profile.role}</p>

      <nav aria-label="On this page" className="index">
        <a href="#projects" className="index-work">
          {siteCopy.nav.work}
        </a>
        <ul className="index-projects">
          {projects.map((p) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                aria-current={mark(p.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(p.id)}
                onPointerLeave={() => onPoint(null)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && onPoint(p.id)}
                onBlur={() => onPoint(null)}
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
