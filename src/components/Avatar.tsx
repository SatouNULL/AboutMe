import { useState } from "react";

type AvatarProps = {
  name: string;
  src: string;
};

export default function Avatar({ name, src }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <div className="avatar">{name[0]}</div>;
  }

  return <img className="avatar" src={src} alt={name} onError={() => setFailed(true)} />;
}
