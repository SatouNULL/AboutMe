type LinkButtonProps = {
  label: string;
  url: string;
  icon: string;
};

export default function LinkButton({ label, url, icon }: LinkButtonProps) {
  return (
    <a className="button" href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}>
      {/* The logo is a mask filled with the text colour, so it follows the hover colour */}
      <span className={`link-icon link-icon--${label.toLowerCase()}`} style={{ maskImage: `url(${icon})`, WebkitMaskImage: `url(${icon})` }} />
    </a>
  );
}
