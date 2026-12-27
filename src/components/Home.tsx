import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigationType } from 'react-router-dom';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '../home.css';
import { drain, pour, spreading } from '../ascii/flood';
import { drawings, projects, siteCopy } from '../data';
import About from './About';
import AsciiDrawing, { StainButton, type Drop } from './AsciiDrawing';
import Contact from './Contact';
import Experience from './Experience';
import News from './News';
import Projects from './Projects';
import Publications from './Publications';
import SideColumn, { sections } from './SideColumn';

const FIRST = 'home';
const DWELL_MS = 240;
let leftAt: number | null = null; // where the reader was before opening a project
const stainOf = (id: string) => projects.find((p) => p.id === id)?.stain ?? 'crimson';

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

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const current = useCurrent();
  // Where the next flood starts: under the pointer that asked for it.
  const drop = useRef<Drop>({ x: 0, y: 0 });
  // The project the page is scrolling to after a press in the index.
  const goal = useRef({ id: '', until: 0 });
  // The project being pointed at in the index, shown by the first drawing.
  const [pointed, setPointed] = useState<string | null>(null);
  // The drawing whose stain was left on the page.
  const [stained, setStained] = useState<string | null>(null);
  const project = projects.find((p) => p.id === pointed);
  const colour = pointed ?? stained;
  const ground = colour ? stainOf(colour) : null;

  useLayoutEffect(() => {
    pour(root.current!, ground, drop.current.x, drop.current.y);
  }, [ground]);
  useEffect(() => drain, []);

  // Going back returns to the drawing the reader left, not to the top.
  const arrival = useRef(useNavigationType());
  useLayoutEffect(() => {
    if (arrival.current === 'POP' && leftAt !== null) window.scrollTo({ top: leftAt, behavior: 'instant' });
    return () => {
      leftAt = window.scrollY;
    };
  }, []);

  // Crossing the index on the way to something else does not count as pointing.
  const pointing = useRef(false);
  const dwell = useRef<ReturnType<typeof setTimeout>>();
  const point = useCallback((id: string | null, at?: Drop) => {
    const go = () => {
      if (at) drop.current = at;
      pointing.current = id !== null;
      setPointed(id);
    };
    clearTimeout(dwell.current);
    if (id && !pointing.current) dwell.current = setTimeout(go, 80);
    else go();
  }, []);
  useEffect(() => () => clearTimeout(dwell.current), []);
  const choose = useCallback((id: string, at: Drop) => {
    drop.current = at;
    goal.current = { id, until: performance.now() + 2500 }; // pass over the projects on the way
    setStained(id);
  }, []);
  const wash = useCallback((at: Drop) => {
    drop.current = at;
    setStained(null);
  }, []);
  const stain = useCallback((id: string, at: Drop) => {
    drop.current = at;
    setStained((was) => (was === id ? null : id));
  }, []);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      point(null);
      setStained(null);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [point]);

  // Reading a project stains the page with its colour, from the side it comes in;
  // the other sections are on paper. Projects that only fly past are left out and
  // one flood ends before the next, so that fast scrolling never flickers.
  const lastY = useRef(0);
  useEffect(() => {
    let timer = setTimeout(turn, DWELL_MS);
    function turn() {
      const passing = goal.current.id !== current && performance.now() < goal.current.until;
      if (spreading() || passing) {
        timer = setTimeout(turn, 120);
        return;
      }
      const y = window.scrollY;
      drop.current = { x: window.innerWidth / 2, y: y >= lastY.current ? window.innerHeight : 0 };
      lastY.current = y;
      const project = projects.some((p) => p.id === current) ? current : null;
      // Above the projects a stain the reader put on the first drawing stays.
      setStained((was) => (current === null && was === FIRST ? was : project));
    }
    return () => clearTimeout(timer);
  }, [current]);

  // With a mouse the index can call up any drawing, so have them ready.
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (min-width: 900px)').matches) return;
    import('../ascii/stage')
      .then((stage) => stage.preload(projects.map((p) => p.drawing)))
      .catch(() => {});
  }, []);

  return (
    <div className="home" ref={root}>
      <div className="flood" aria-hidden="true" />
      <a href="#projects" className="skip">
        {siteCopy.skip}
      </a>
      <SideColumn current={current} onPoint={point} onChoose={choose} onTheme={wash} />
      <main>
        <div id={FIRST} data-pointed={project ? '' : undefined}>
          <AsciiDrawing
            form={project?.drawing ?? 'heart'}
            keywords={project?.keywords}
            stain="crimson"
            on={stained === FIRST}
            onStain={(at) => stain(FIRST, at)}
            first
          />
          <StainButton
            stain="crimson"
            on={stained === FIRST}
            name={drawings.heart}
            onStain={(at) => stain(FIRST, at)}
          />
        </div>
        <Projects stained={stained} onStain={stain} />
        <Publications />
        <Experience />
        <About />
        <News />
        <Contact />
      </main>
    </div>
  );
}
