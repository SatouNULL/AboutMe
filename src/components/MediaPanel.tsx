import { profile } from "../profile";
import Section from "./Section";
import CoverGrid from "./CoverGrid";

export default function MediaPanel() {
  return (
    <>
      <Section title="games">
        <CoverGrid items={profile.games} />
      </Section>

      <Section title="light novels">
        <CoverGrid items={profile.lightNovels} />
      </Section>

      <Section title="visual novels">
        <CoverGrid items={profile.visualNovels} />
      </Section>

      <Section title="manga">
        <CoverGrid items={profile.manga} />
      </Section>

      <Section title="anime">
        <CoverGrid items={profile.anime} />
      </Section>

      <Section title="artists">
        <div className="artists">
          <CoverGrid items={profile.artists} />
        </div>
      </Section>
    </>
  );
}
