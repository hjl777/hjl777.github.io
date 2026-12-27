import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { projects, siteCopy, type Project } from '../data';
import { range } from '../lib/format';
import { markProjectEnter, markSharedEnter } from '../lib/motion';
import AsciiDrawing from './AsciiDrawing';

function Entry({ p }: { p: Project }) {
  const [form, setForm] = useState(p.drawing);
  const to = `/projects/${p.id}`;

  return (
    <article id={p.id} className="entry">
      <AsciiDrawing form={form} keywords={p.keywords} />
      {p.outcomes && (
        <div className="outcomes" role="group" aria-label={siteCopy.projects.outcomesLabel}>
          {p.outcomes.map((o) => (
            <button
              key={o.drawing}
              type="button"
              aria-pressed={form === o.drawing}
              onClick={() => setForm(o.drawing)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <div className="entry-text">
        <h2 style={{ viewTransitionName: `project-title-${p.id}` } as CSSProperties}>
          <Link to={to} viewTransition onClick={markProjectEnter}>
            {p.shortTitle ?? p.title}
          </Link>
        </h2>
        <p>{p.summary ?? p.description}</p>
        <p className="entry-meta">
          {p.period && <span className="quiet">{range(p.period)}</span>}
          <Link
            to={to}
            viewTransition
            onClick={markProjectEnter}
            className="line"
            aria-label={`${siteCopy.projects.caseStudyLabel}: ${p.shortTitle ?? p.title}`}
          >
            {siteCopy.projects.caseStudyLabel}
          </Link>
        </p>
      </div>
      {p.figure && (
        <figure>
          <div className={`plate plate-${p.figure.kind}`}>
            <img
              src={p.figure.src}
              width={p.figure.width}
              height={p.figure.height}
              style={{ aspectRatio: `${p.figure.width} / ${p.figure.height}` }}
              alt={p.figure.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="quiet">{p.figure.caption}</figcaption>
        </figure>
      )}
    </article>
  );
}

export default function Projects() {
  return (
    <div id="projects">
      {projects.map((p) => (
        <Entry key={p.id} p={p} />
      ))}
      <p className="after">
        <Link to="/projects" viewTransition onClick={markSharedEnter} className="line">
          {siteCopy.projects.allCta}
        </Link>
      </p>
    </div>
  );
}
