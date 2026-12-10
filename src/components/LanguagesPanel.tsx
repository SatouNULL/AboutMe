import { profile } from "../profile";
import Section from "./Section";

export default function LanguagesPanel() {
  return (
    <>
      <Section title="languages I am fluent in">
        <ul className="chips">
          {profile.languages.fluent.map((language) => (
            <li className={language === "[redacted]" ? "chip redacted-language" : "chip"} key={language}>{language}</li>
          ))}
        </ul>
      </Section>

      <Section title="languages I am learning">
        <ul className="chips">
          {profile.languages.learning.map((language) => (
            <li className="chip" key={language}>{language}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}
