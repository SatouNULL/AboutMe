import { useState } from "react";
import { profile } from "./profile";
import AvatarPipe from "./components/AvatarPipe";
import Tabs from "./components/Tabs";
import AboutPanel from "./components/AboutPanel";
import MediaPanel from "./components/MediaPanel";
import CharactersPanel from "./components/CharactersPanel";

const tabs = ["favourite media", "about", "favourite characters"];

export default function App() {
  const [activeTab, setActiveTab] = useState("about");

  return (
    <main className="card">
      <header className="header">
        <AvatarPipe
          name={profile.name}
          sources={[
            "avatars/github.png",
            "avatars/discord.png",
            "avatars/youtube.jpg",
            "avatars/steam.jpg",
            "avatars/myanimelist.jpg",
          ]}
        />
        <h1>{profile.name}</h1>
      </header>

      <Tabs tabs={tabs} active={activeTab} onSelect={setActiveTab} />

      <div className="panel" key={activeTab}>
        {activeTab === "about" && <AboutPanel />}
        {activeTab === "favourite media" && <MediaPanel />}
        {activeTab === "favourite characters" && <CharactersPanel />}
      </div>
    </main>
  );
}
