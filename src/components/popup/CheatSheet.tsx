import { HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CheatSheetProps {
  onClose: () => void;
}

export function CheatSheet({ onClose }: CheatSheetProps) {
  return (
    <div className="absolute inset-0 bg-gray-950/90 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-yellow-400" />
            CSS Selector Cheat Sheet
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-gray-400 hover:text-gray-100">
            <X className="w-5 h-5" />
          </Button>
        </div>
        <div className="overflow-y-auto p-4 space-y-4 text-sm text-gray-300">
          <div className="space-y-2">
            <h3 className="font-medium text-white">Basic Selectors</h3>
            <div className="grid grid-cols-[1fr,2fr] gap-2 p-2 bg-gray-950/50 rounded">
              <code className="text-blue-400">div</code>
              <span>Selects all &lt;div&gt; elements</span>
              <code className="text-blue-400">.classname</code>
              <span>Selects by class name</span>
              <code className="text-blue-400">#id</code>
              <span>Selects by ID</span>
              <code className="text-blue-400">*</code>
              <span>Selects all elements</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-white">Hierarchy</h3>
            <div className="grid grid-cols-[1fr,2fr] gap-2 p-2 bg-gray-950/50 rounded">
              <code className="text-blue-400">div &gt; p</code>
              <span>Direct child (p inside div)</span>
              <code className="text-blue-400">div p</code>
              <span>Descendant (p inside div, any level)</span>
              <code className="text-blue-400">div + p</code>
              <span>Next sibling (p directly after div)</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-white">Attributes</h3>
            <div className="grid grid-cols-[1fr,2fr] gap-2 p-2 bg-gray-950/50 rounded">
              <code className="text-blue-400">[attr]</code>
              <span>Elements with attribute "attr"</span>
              <code className="text-blue-400">[attr="val"]</code>
              <span>Attribute equals "val"</span>
              <code className="text-blue-400">img[src]</code>
              <span>Images with src attribute</span>
              <code className="text-blue-400">a[href]</code>
              <span>Links with href attribute</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-white">Pseudo-classes</h3>
            <div className="grid grid-cols-[1fr,2fr] gap-2 p-2 bg-gray-950/50 rounded">
              <code className="text-blue-400">:first-child</code>
              <span>First child of parent</span>
              <code className="text-blue-400">:last-child</code>
              <span>Last child of parent</span>
              <code className="text-blue-400">:nth-child(2)</code>
              <span>2nd child of parent</span>
              <code className="text-blue-400">:not(.cls)</code>
              <span>Elements without class "cls"</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-white">Complex Chaining</h3>
            <div className="grid grid-cols-[1fr,2fr] gap-2 p-2 bg-gray-950/50 rounded">
              <code className="text-blue-400">div.card &gt; ul &gt; li:first-child a</code>
              <span>Link in first item of list in card</span>
              <code className="text-blue-400">form#login input[type="text"]:not([disabled])</code>
              <span>Enabled text input in login form</span>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-gray-800 bg-gray-900/50 text-xs text-gray-500 text-center">
          Click anywhere outside or the X button to close.
        </div>
      </div>
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
}
