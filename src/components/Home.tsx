import { useEffect, useState } from 'react';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '../home.css';
import { projects, siteCopy } from '../data';
import About from './About';
import AsciiDrawing from './AsciiDrawing';
import Contact from './Contact';
import Experience from './Experience';
import News from './News';
import Projects from './Projects';
import Publications from './Publications';
import SideColumn from './SideColumn';

export default function Home() {
  // The project being pointed at in the index, shown by the first drawing.
  const [pointed, setPointed] = useState<string | null>(null);
  const project = projects.find((p) => p.id === pointed);

  // With a mouse the index can call up any drawing, so have them ready.
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (min-width: 900px)').matches) return;
    import('../ascii/stage')
      .then((stage) => stage.preload(projects.map((p) => p.drawing)))
      .catch(() => {});
  }, []);

  return (
    <div className="home">
      <a href="#projects" className="skip">
        {siteCopy.skip}
      </a>
      <SideColumn onPoint={setPointed} />
      <main>
        <div id="home">
          <AsciiDrawing form={project?.drawing ?? 'heart'} keywords={project?.keywords} first />
        </div>
        <Projects />
        <Publications />
        <Experience />
        <About />
        <News />
        <Contact />
      </main>
    </div>
  );
}
