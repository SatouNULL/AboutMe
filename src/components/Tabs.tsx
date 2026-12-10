type TabsProps = {
  tabs: string[];
  active: string;
  onSelect: (tab: string) => void;
};

export default function Tabs({ tabs, active, onSelect }: TabsProps) {
  return (
    <nav className="tabs">
      {tabs.map((tab) => (
        <button
          key={tab}
          className={tab === active ? "tab active" : "tab"}
          onClick={() => onSelect(tab)}
        >
          {tab}
        </button>
      ))}
    </nav>
  );
}
