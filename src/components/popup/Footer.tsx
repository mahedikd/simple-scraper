import { Rocket, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrapeStatus } from "@/types";
import { cn } from "@/lib/utils";

interface FooterProps {
  handleStart: () => void;
  isRunning: boolean;
  url: string;
  status: ScrapeStatus;
  handleClearResults: () => void;
  handleDownload: () => void;
  handleStop: () => void;
}

export function Footer({
  handleStart,
  handleStop,
  isRunning,
  url,
  status,
  handleClearResults,
  handleDownload,
}: FooterProps) {
  return (
    <div className="p-4 bg-gray-950 border-t border-gray-800 flex flex-col gap-3">
      {/* Start/Stop Button */}
      {isRunning ? (
        <Button
          onClick={handleStop}
          className="w-full flex items-center justify-center gap-2 py-2.5 font-bold text-sm uppercase tracking-wide transition-all shadow-lg bg-red-600 hover:bg-red-700 text-white shadow-red-900/20"
        >
          <X className="w-4 h-4 fill-current" />
          Stop Scraping
        </Button>
      ) : (
        <Button
          onClick={handleStart}
          disabled={!url}
          className={cn(
            "w-full flex items-center justify-center gap-2 py-2.5 font-bold text-sm uppercase tracking-wide transition-all shadow-lg",
            !url
              ? "bg-gray-800 text-gray-500 cursor-not-allowed hover:bg-gray-800"
              : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-900/20",
          )}
        >
          <Rocket className="w-4 h-4 fill-current" />
          Start Scraping
        </Button>
      )}

      {/* Results / Status */}
      <div className="relative rounded-lg bg-black/50 border border-gray-800 p-3 min-h-[100px] max-h-[300px] flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono text-gray-500 uppercase">
            Status:{" "}
            <span className={cn("font-bold", status.state === "error" ? "text-red-500" : "text-green-500")}>
              {status.state}
            </span>
          </span>
          {status.data &&
            (Array.isArray(status.data) ? status.data.length > 0 : Object.keys(status.data).length > 0) && (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearResults}
                  className="h-auto p-0 text-[10px] text-gray-400 hover:text-red-400 hover:bg-transparent"
                  title="Clear Results"
                >
                  <X className="w-3 h-3 mr-1" />
                  Clear
                </Button>
                <div className="w-px h-3 bg-gray-700 my-auto"></div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  className="h-auto p-0 text-[10px] text-green-400 hover:text-green-300 hover:bg-transparent"
                >
                  <Save className="w-3 h-3 mr-1" />
                  Download JSON ({Array.isArray(status.data) ? status.data.length : 1})
                </Button>
              </div>
            )}
        </div>

        <div className="flex-1 overflow-auto font-mono text-xs">
          {status.message && (
            <div className="text-gray-300 mb-2 border-b border-gray-800 pb-2">{status.message}</div>
          )}
          {status.data && (
            <pre className="text-green-300/80 whitespace-pre-wrap break-all">
              {JSON.stringify(status.data, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
