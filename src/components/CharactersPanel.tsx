import { profile } from "../profile";
import Section from "./Section";
import CharacterGrid from "./CharacterGrid";

export default function CharactersPanel() {
  return (
    <>
      <Section title="oshi">
        <CharacterGrid items={profile.oshi} />
      </Section>

      <Section title="waifu">
        <CharacterGrid items={profile.waifus} />
      </Section>

      <Section title="best boys">
        <CharacterGrid items={profile.bestBoys} />
      </Section>
    </>
  );
}
