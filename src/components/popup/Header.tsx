import { useRef, useState } from "react";
import { Bot, Loader2, FileDown, FileUp, Eraser, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrapeStatus } from "@/types";
import { CheatSheet } from "./CheatSheet";

interface HeaderProps {
  status: ScrapeStatus;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExport: () => void;
  onClear: () => void;
}

export function Header({ status, onImport, onExport, onClear }: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  return (
    <>
      <header className="flex items-center gap-2 p-4 border-b border-gray-800 bg-gray-950 relative z-10">
        <Bot className="w-5 h-5 text-blue-500" />
        <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
          Simple Scraper
        </h1>
        <div className="ml-auto flex items-center gap-2">
          {status.state === "running" && (
            <span className="flex items-center gap-2 text-xs font-mono text-yellow-400 mr-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Processing...
            </span>
          )}

          <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={onImport} />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowCheatSheet(true)}
            className="bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-yellow-400"
            title="CSS Selector Cheat Sheet"
          >
            <HelpCircle className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            className="bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-blue-400"
            title="Import Config"
          >
            <FileDown className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={onExport}
            className="bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-green-400"
            title="Export Config"
          >
            <FileUp className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-gray-700 mx-1"></div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onClear}
            className="bg-gray-800 hover:bg-red-900/50 text-gray-400 hover:text-red-400"
            title="Clear All"
          >
            <Eraser className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {showCheatSheet && <CheatSheet onClose={() => setShowCheatSheet(false)} />}
    </>
  );
}
