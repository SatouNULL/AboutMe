import { useEffect, useState } from "react";
import ProgressiveImage from "./ProgressiveImage";

type Persona = {
  name: string;
  image: string;
  url: string;
  note?: string;
};

type Character = Persona & {
  // Another identity of the same person (alter ego, or who they became after graduating).
  // When set, the tile flips between the two like a coin.
  alt?: Persona;
};

type CharacterGridProps = {
  items: Character[];
};

const STILL_MS = 3000;
const SPIN_MS = 1000;
const NAME_SWITCH_DELAY_MS = 500; // after the toss starts, mid-spin
const TURNS_PER_FLIP = 2.5; // a half-turn more than whole turns, so it lands on the other face

type Face = 0 | 1; // 0 = front, 1 = back
// rest: lying still, drawn flat like a normal icon
// prep: one frame at its starting angle with no transition, so the spin starts from there
// spin: animating to TURNS_PER_FLIP turns further
type Phase = "rest" | "prep" | "spin";

function PlainCharacter({ item }: { item: Persona }) {
  return (
    <a className="character" href={item.url} target="_blank" rel="noreferrer">
      <ProgressiveImage src={item.image} alt={item.name} />
      <span>{item.name}</span>
      {item.note && <small className="character-note">{item.note}</small>}
    </a>
  );
}

function FlippingCharacter({ front, back }: { front: Persona; back: Persona }) {
  const [face, setFace] = useState<Face>(0);
  const [phase, setPhase] = useState<Phase>("rest");
  const [nameFace, setNameFace] = useState<Face>(0);

  useEffect(() => {
    if (phase === "rest") {
      const id = window.setTimeout(() => setPhase("prep"), STILL_MS);
      return () => window.clearTimeout(id);
    }

    if (phase === "prep") {
      // Wait two frames so the starting angle is painted before the transition starts.
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setPhase("spin"));
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }

    const other: Face = face === 0 ? 1 : 0;
    const nameId = window.setTimeout(() => setNameFace(other), NAME_SWITCH_DELAY_MS);
    const landId = window.setTimeout(() => {
      setFace(other);
      setPhase("rest");
    }, SPIN_MS);
    return () => {
      window.clearTimeout(nameId);
      window.clearTimeout(landId);
    };
  }, [phase, face]);

  const startAngle = face * 180;
  // At rest there is no transform at all, so the coin is drawn exactly like a normal icon
  // and lines up with them; 3D is only used while it spins.
  const transform =
    phase === "rest"
      ? undefined
      : `rotateY(${phase === "spin" ? startAngle + TURNS_PER_FLIP * 360 : startAngle}deg)`;
  const flipped = nameFace === 1;
  const shown = flipped ? back : front;
  const hasNote = Boolean(front.note || back.note);
  const faceClass = (f: Face, base: string) =>
    phase === "rest" && face !== f ? `${base} face-off` : base;

  // Both names (and notes) sit in the same grid cell, so the box is always as wide as the
  // wider one and as tall as the taller one; only the shown one is visible.
  return (
    <a className="character" href={shown.url} target="_blank" rel="noreferrer">
      <div className="coin-spin">
        <div className={`coin ${phase}`} style={{ transform }}>
          <ProgressiveImage className={faceClass(0, "coin-front")} src={front.image} alt={flipped ? "" : front.name} />
          <ProgressiveImage className={faceClass(1, "coin-back")} src={back.image} alt={flipped ? back.name : ""} />
        </div>
      </div>
      <span className="name-stack">
        <span className={flipped ? "is-hidden" : undefined}>{front.name}</span>
        <span className={flipped ? undefined : "is-hidden"}>{back.name}</span>
      </span>
      {hasNote && (
        <small className="character-note name-stack">
          <span className={flipped ? "is-hidden" : undefined}>{front.note}</span>
          <span className={flipped ? undefined : "is-hidden"}>{back.note}</span>
        </small>
      )}
    </a>
  );
}

export default function CharacterGrid({ items }: CharacterGridProps) {
  return (
    <div className="characters">
      {items.map((item) =>
        item.alt ? (
          <FlippingCharacter key={item.name} front={item} back={item.alt} />
        ) : (
          <PlainCharacter key={item.name} item={item} />
        ),
      )}
    </div>
  );
}
