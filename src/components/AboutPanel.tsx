import { profile } from "../profile";
import Section from "./Section";
import LinkButton from "./LinkButton";
import LanguagesPanel from "./LanguagesPanel";

export default function AboutPanel() {
  return (
    <>
      <div className="bio">
        {profile.bio.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat-label">CURRENT</span>
          <span className="stat-label">AGE</span>
          <span className="stat-number">
            2<span className="redacted-age">0</span>
          </span>
        </div>
        {profile.since.map((item) => (
          <div className="stat" key={item.label}>
            <span className="stat-label">{item.label}</span>
            <span className="stat-label">SINCE AGE</span>
            <span className="stat-number">{item.age}</span>
          </div>
        ))}
      </div>

      <ul className="tags">
        {profile.traits.map((trait) => (
          <li className="tag" key={trait}>{trait}</li>
        ))}
      </ul>

      <LanguagesPanel />

      <Section title="links">
        <div className="links">
          {profile.links.map((link) => (
            <LinkButton key={link.url} label={link.label} url={link.url} icon={link.icon} />
          ))}
        </div>
      </Section>
    </>
  );
}
