import { experience, honors, profile, siteCopy } from '../data';
import { plain, range } from '../lib/format';

export default function Experience() {
  return (
    <section id="cv" className="part">
      <h2>{siteCopy.experience.title}</h2>
      <ul className="rows dated">
        {experience.map((item) => (
          <li key={item.period}>
            <span className="quiet date">{range(item.period)}</span>
            <span>{item.role}</span>
            <span className="quiet">{plain(item.org)}</span>
            <span className="quiet detail">{plain(item.bullets[0])}</span>
          </li>
        ))}
      </ul>

      <h3>{siteCopy.experience.educationLabel}</h3>
      <ul className="rows dated">
        {profile.education.map((item) => (
          <li key={item.degree}>
            <span className="quiet date">{range(item.period)}</span>
            <span>{item.degree}</span>
            <span className="quiet">{item.org}</span>
          </li>
        ))}
      </ul>

      <h3>{siteCopy.experience.honorsLabel}</h3>
      <ul className="rows dated">
        {honors.map((item) => (
          <li key={item.title}>
            <span className="quiet date">{range(item.year)}</span>
            <span>{item.title}</span>
            <span className="quiet">{plain(item.org)}</span>
          </li>
        ))}
      </ul>
      <p className="after">
        <a href={profile.cvUrl} download="Hojae-Lee-CV.pdf" className="line">
          {siteCopy.experience.cvCta}
        </a>
      </p>
    </section>
  );
}
