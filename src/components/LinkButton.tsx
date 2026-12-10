type LinkButtonProps = {
  label: string;
  url: string;
};

export default function LinkButton({ label, url }: LinkButtonProps) {
  return (
    <a className="button" href={url} target="_blank" rel="noreferrer">
      {label}
    </a>
  );
}
