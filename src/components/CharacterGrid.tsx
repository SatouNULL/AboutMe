import { useEffect, useState } from "react";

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
const FLIP_INTERVAL_MS = SPIN_MS + STILL_MS;
const NAME_SWITCH_DELAY_MS = 500; // after the toss starts, mid-spin
const TURNS_PER_FLIP = 2.5; // a half-turn more than whole turns, so it lands on the other face

function PlainCharacter({ item }: { item: Persona }) {
  return (
    <a className="character" href={item.url} target="_blank" rel="noreferrer">
      <img src={item.image} alt={item.name} />
      <span>{item.name}</span>
      {item.note && <small className="character-note">{item.note}</small>}
    </a>
  );
}

function FlippingCharacter({ front, back }: { front: Persona; back: Persona }) {
  const [spins, setSpins] = useState(0);
  const [landed, setLanded] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setSpins((n) => n + 1), FLIP_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  // Name and link switch NAME_SWITCH_DELAY_MS after the coin is tossed.
  useEffect(() => {
    const id = window.setTimeout(() => setLanded(spins), NAME_SWITCH_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [spins]);

  const flipped = landed % 2 === 1;
  const shown = flipped ? back : front;
  const hasNote = Boolean(front.note || back.note);

  // Both names (and notes) sit in the same grid cell, so the box is always as wide as the
  // wider one and as tall as the taller one; only the shown one is visible.
  return (
    <a className="character" href={shown.url} target="_blank" rel="noreferrer">
      <div className="coin-toss">
        <div className="coin" style={{ transform: `rotateY(${spins * TURNS_PER_FLIP * 360}deg)` }}>
          <img className="coin-front" src={front.image} alt={flipped ? "" : front.name} />
          <img className="coin-back" src={back.image} alt={flipped ? back.name : ""} />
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
