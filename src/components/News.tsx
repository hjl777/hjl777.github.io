import { news, siteCopy } from '../data';
import { plain } from '../lib/format';

const month = (iso: string) => {
  const [y, m] = iso.split('-').map(Number);
  return new Date(y, m - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

// Only the latest few: a sign of recent activity, not a changelog.
export default function News() {
  return (
    <section id="news" className="part">
      <h2>{siteCopy.news.title}</h2>
      <ul className="rows dated">
        {news.slice(0, 3).map((n) => (
          <li key={n.date}>
            <span className="quiet date">{month(n.date)}</span>
            {n.href ? (
              <a href={n.href} target="_blank" rel="noreferrer">
                {plain(n.text)}
              </a>
            ) : (
              <span>{plain(n.text)}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
