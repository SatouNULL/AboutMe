import ProgressiveImage from "./ProgressiveImage";

type Cover = {
  title: string;
  url: string;
  image: string;
};

type CoverGridProps = {
  items: Cover[];
};

export default function CoverGrid({ items }: CoverGridProps) {
  return (
    <div className="covers">
      {items.map((item) => (
        <a className="cover" key={item.url} href={item.url} target="_blank" rel="noreferrer">
          <ProgressiveImage src={item.image} alt={item.title} />
          <span>{item.title}</span>
        </a>
      ))}
    </div>
  );
}
