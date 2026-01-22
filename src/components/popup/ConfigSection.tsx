import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ConfigSectionProps {
  url: string;
  setUrl: (url: string) => void;
  containerSelector: string;
  setContainerSelector: (selector: string) => void;
}

export function ConfigSection({ url, setUrl, containerSelector, setContainerSelector }: ConfigSectionProps) {
  return (
    <div className="space-y-4">
      {/* URL Input */}
      <div className="space-y-1">
        <Label className="uppercase tracking-wider text-xs text-gray-400">Target URL</Label>
        <Input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-600 focus-visible:ring-blue-500"
        />
      </div>

      {/* Container Selector Input */}
      <div className="space-y-1">
        <Label className="uppercase tracking-wider text-xs text-gray-400">
          Container Selector (Optional)
        </Label>
        <Input
          type="text"
          value={containerSelector}
          onChange={(e) => setContainerSelector(e.target.value)}
          placeholder="e.g. .product-card (Scopes steps to this element)"
          className="bg-gray-800 border-gray-700 text-yellow-300 placeholder:text-gray-600 focus-visible:ring-yellow-500"
        />
        <p className="text-[10px] text-gray-500">
          If set, the scraper finds these containers first, then runs steps <i>inside</i> each one. Fixes data
          mismatch issues.
        </p>
      </div>
    </div>
  );
}
