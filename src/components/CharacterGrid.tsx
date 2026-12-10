type Character = {
  name: string;
  image: string;
  url: string;
};

type CharacterGridProps = {
  items: Character[];
};

export default function CharacterGrid({ items }: CharacterGridProps) {
  return (
    <div className="characters">
      {items.map((item) => (
        <a className="character" key={item.name} href={item.url} target="_blank" rel="noreferrer">
          <img src={item.image} alt={item.name} />
          <span>{item.name}</span>
        </a>
      ))}
    </div>
  );
}
