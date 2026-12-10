import { useState } from "react";
import { profile } from "./profile";
import Avatar from "./components/Avatar";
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
        <div className="avatars">
          <Avatar name={profile.name} src="avatars/github.png" />
          <Avatar name={profile.name} src="avatars/discord.png" />
        </div>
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
