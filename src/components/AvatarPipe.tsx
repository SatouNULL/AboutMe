import Avatar from "./Avatar";

type AvatarPipeProps = {
  name: string;
  sources: string[];
};

// Avatars slide sideways in an endless loop through a row with faded ends.
// The list is drawn twice back to back; the track moves left by exactly one copy and then
// starts over, so the loop has no visible jump.
export default function AvatarPipe({ name, sources }: AvatarPipeProps) {
  return (
    <div className="avatar-pipe">
      <div className="avatar-pipe-track">
        {[0, 1].map((copy) => (
          <div className="avatar-pipe-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {sources.map((src) => (
              <Avatar key={src} name={name} src={src} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
