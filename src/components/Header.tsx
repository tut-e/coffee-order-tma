import { QrCode } from "lucide-react";

interface HeaderProps {
  firstName: string;
  bonusPoints: number;
  activeTab: "menu" | "loyalty";
  onToggleTab: (tab: "menu" | "loyalty") => void;
}

export function Header({
  firstName,
  bonusPoints,
  activeTab,
  onToggleTab,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-tgBg/90 backdrop-blur-md px-4 sm:px-8 md:px-12 py-3 border-b border-tgSecondaryBg flex items-center justify-between">
      <div
        onClick={() => onToggleTab("menu")}
        className="flex items-center gap-2.5 cursor-pointer"
      >
        <img
          src="/favicon-header.svg"
          alt="KOVA Logo"
          className="w-9 h-9 rounded-xl object-cover shrink-0 shadow-xs"
        />
        <div>
          <p className="text-xs text-tgHint">KOVA Coffee</p>
          <p className="text-sm font-semibold text-tgText leading-tight">
            Привет, {firstName}!
          </p>
        </div>
      </div>

      <button
        onClick={() => onToggleTab(activeTab === "menu" ? "loyalty" : "menu")}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-tgSecondaryBg text-tgText text-sm font-medium active:scale-95 transition-transform"
      >
        <QrCode size={16} className="text-tgButton" />
        <span>{bonusPoints} Б</span>
      </button>
    </header>
  );
}
