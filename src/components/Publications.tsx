import { useState } from 'react';
import { contacts, publications, siteCopy, type Publication } from '../data';

const scholarUrl = contacts.find((c) => c.icon === 'scholar')?.href;
const selected = publications.filter((p) => p.selected);
const byYear = [...new Set(publications.map((p) => p.year))]
  .sort((a, b) => b - a)
  .map((year) => ({ year, papers: publications.filter((p) => p.year === year) }));

/** `**name**` marks the site owner in an author list. */
const authors = (list: string) =>
  list
    .split(/\*\*([^*]+)\*\*/)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

function Paper({ p, full = false }: { p: Publication; full?: boolean }) {
  const href = p.links?.publisher ?? p.links?.arxiv ?? p.links?.pdf;
  return (
    <li>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer">
          {p.title}
        </a>
      ) : (
        <span>{p.title}</span>
      )}
      {full && <span className="quiet">{authors(p.authors)}</span>}
      <span className="quiet">
        {p.venue}, {p.year}
        {p.badge && /author/i.test(p.badge) && `. ${p.badge}`}
      </span>
    </li>
  );
}

export default function Publications() {
  const [all, setAll] = useState(false);
  return (
    <section id="publications" className="part">
      <h2>{siteCopy.publications.title}</h2>
      <p className="lede">{siteCopy.publications.intro}</p>
      {all ? (
        byYear.map(({ year, papers }) => (
          <div key={year} className="year">
            <h3>{year}</h3>
            <ul className="rows">
              {papers.map((p) => (
                <Paper key={p.id} p={p} full />
              ))}
            </ul>
          </div>
        ))
      ) : (
        <ul className="rows">
          {selected.map((p) => (
            <Paper key={p.id} p={p} />
          ))}
        </ul>
      )}
      <p className="after">
        <button type="button" className="line" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? siteCopy.publications.showSelected : siteCopy.publications.showAll}
        </button>
        <a href={scholarUrl} target="_blank" rel="noreferrer" className="line">
          {siteCopy.publications.scholarCta}
        </a>
      </p>
    </section>
  );
}
