import { contacts, profile, siteCopy } from '../data';

export default function Contact() {
  return (
    <section id="contact" className="part contact">
      <h2>{siteCopy.contact.title}</h2>
      <p className="lede">{profile.status}</p>
      <ul>
        {contacts.map((c) => (
          <li key={c.label}>
            {c.icon === 'mail' ? (
              <a href={c.href} className="line">
                {profile.email}
              </a>
            ) : (
              <a href={c.href} target="_blank" rel="noreferrer">
                {c.label}
              </a>
            )}
          </li>
        ))}
      </ul>
      <p className="quiet">{profile.location}</p>
    </section>
  );
}
