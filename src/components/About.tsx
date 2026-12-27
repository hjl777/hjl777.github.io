import portrait from '../ascii/portrait.json';
import { profile, siteCopy } from '../data';
import { plain } from '../lib/format';
import { AsciiText } from './AsciiDrawing';

// The bio marks technical terms with backticks; this page sets them as text.
const text = (paragraph: string) =>
  plain(paragraph.replace(/`/g, ''))
    .split(/\*([^*]+)\*/)
    .map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

export default function About() {
  return (
    <section id="about" className="part about">
      <div role="img" aria-label={siteCopy.about.portraitAlt} className="portrait">
        <AsciiText still={portrait} theme="light" />
        <AsciiText still={portrait} theme="dark" />
      </div>
      <h2>{siteCopy.about.title}</h2>
      <p className="lede">{profile.thesis}</p>
      <div className="prose-plain">
        {profile.longBio.map((paragraph) => (
          <p key={paragraph}>{text(paragraph)}</p>
        ))}
      </div>
      <h3>{siteCopy.about.practiceLabel}</h3>
      <ul className="practice">
        {profile.interests.map((interest) => (
          <li key={interest}>{interest.replace(/ · /g, ', ')}</li>
        ))}
      </ul>
    </section>
  );
}
