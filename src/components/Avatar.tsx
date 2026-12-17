import { useState } from "react";
import ProgressiveImage from "./ProgressiveImage";

type AvatarProps = {
  name: string;
  src: string;
};

export default function Avatar({ name, src }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <div className="avatar">{name[0]}</div>;
  }

  return <ProgressiveImage className="avatar" src={src} alt={name} onError={() => setFailed(true)} />;
}
