import { Trash2, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrapeStep } from "@/types";
import { StepList } from "./StepList"; // Circular import, but usually works in modern bundlers

interface StepItemProps {
  step: ScrapeStep;
  removeStep: (id: string) => void;
  updateStep: (id: string, field: keyof ScrapeStep, value: any) => void;
}

export function StepItem({ step, removeStep, updateStep }: StepItemProps) {
  const handlePick = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0 && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "TOGGLE_PICKER", stepId: step.id });
        window.close();
      }
    });
  };

  const handleAddSubStep = () => {
    const newStep: ScrapeStep = {
      id: crypto.randomUUID(),
      name: "",
      selector: "",
      wait: 1,
      click: false,
      get: "innerText",
      type: "scrape",
      subSteps: [],
    };
    const newSubSteps = [...(step.subSteps || []), newStep];
    updateStep(step.id, "subSteps", newSubSteps);
  };

  const handleRemoveSubStep = (subStepId: string) => {
    const newSubSteps = (step.subSteps || []).filter((s) => s.id !== subStepId);
    updateStep(step.id, "subSteps", newSubSteps);
  };

  const handleUpdateSubStep = (subStepId: string, field: keyof ScrapeStep, value: any) => {
    const newSubSteps = (step.subSteps || []).map((s) => (s.id === subStepId ? { ...s, [field]: value } : s));
    updateStep(step.id, "subSteps", newSubSteps);
  };

  return (
    <div className="p-3 rounded-lg bg-gray-800 border border-gray-700 flex flex-col gap-3 group relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => removeStep(step.id)}
        className="absolute top-2 right-2 h-6 w-6 text-gray-500 hover:text-red-400 hover:bg-transparent opacity-0 group-hover:opacity-100 transition-opacity"
        title="Remove Step"
      >
        <Trash2 className="w-4 h-4" />
      </Button>

      {/* Row 1: Type Selection */}
      <div className="flex gap-2">
        <div className="w-32 space-y-1">
          <Label className="text-[10px] text-gray-500 uppercase">Step Type</Label>
          <Select
            value={step.type || "scrape"}
            onValueChange={(value: any) => {
              updateStep(step.id, "type", value);
              if (value === "visit") {
                updateStep(step.id, "get", "href");
              }
            }}
          >
            <SelectTrigger className="h-8 text-xs bg-gray-900 border-gray-700 text-purple-300 focus:ring-blue-500">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="scrape">Scrape Data</SelectItem>
              <SelectItem value="visit">Visit Links</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 space-y-1">
          <Label className="text-[10px] text-gray-500 uppercase">
            {step.type === "visit" ? "Group Name" : "Field Name"}
          </Label>
          <Input
            type="text"
            value={step.name}
            onChange={(e) => updateStep(step.id, "name", e.target.value)}
            placeholder={step.type === "visit" ? "e.g. Articles" : "e.g. Price"}
            className="h-8 text-xs bg-gray-900 border-gray-700 text-white focus-visible:ring-blue-500"
          />
        </div>
      </div>

      {/* Row 2: Selector & Pick */}
      <div className="space-y-1">
        <Label className="text-[10px] text-gray-500 uppercase">
          {step.type === "visit" ? "Link Selector" : "CSS Selector"}
        </Label>
        <div className="flex gap-2">
          <Input
            type="text"
            value={step.selector}
            onChange={(e) => updateStep(step.id, "selector", e.target.value)}
            placeholder={step.type === "visit" ? "e.g. a.article-link" : "e.g. .price-tag"}
            className="flex-1 h-8 text-xs font-mono bg-gray-900 border-gray-700 text-green-300 focus-visible:ring-blue-500"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePick}
            className="h-8 w-8 text-gray-400 hover:text-blue-400 hover:bg-gray-800"
            title="Pick element from page"
          >
            <MousePointer2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Row 3: Configs */}
      <div className="flex gap-2 items-end">
        <div className="w-16 space-y-1">
          <Label className="text-[10px] text-gray-500">Wait (s)</Label>
          <Input
            type="number"
            min="0"
            value={step.wait}
            onChange={(e) => updateStep(step.id, "wait", Number(e.target.value))}
            className="h-8 text-xs bg-gray-900 border-gray-700 text-white focus-visible:ring-blue-500"
          />
        </div>

        <div className="w-24 space-y-1">
          <Label className="text-[10px] text-gray-500">
            {step.type === "visit" ? "Link Attribute" : "Get Attribute"}
          </Label>
          <Select value={step.get} onValueChange={(value) => updateStep(step.id, "get", value)}>
            <SelectTrigger className="h-8 text-xs bg-gray-900 border-gray-700 text-white focus:ring-blue-500">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {step.type !== "visit" && <SelectItem value="innerText">Text</SelectItem>}
              <SelectItem value="src">Src</SelectItem>
              <SelectItem value="href">Href</SelectItem>
              {step.type !== "visit" && <SelectItem value="value">Value</SelectItem>}
            </SelectContent>
          </Select>
        </div>

        {step.type !== "visit" && (
          <div className="flex items-center pb-2 pl-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-400 hover:text-white select-none">
              <input
                type="checkbox"
                checked={step.click}
                onChange={(e) => updateStep(step.id, "click", e.target.checked)}
                className="rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-0 w-3 h-3"
              />
              Click
            </label>
          </div>
        )}

        <div className="flex items-center pb-2">
          <label
            className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-400 hover:text-white select-none"
            title="Wait for element to appear"
          >
            <input
              type="checkbox"
              checked={step.waitFor || false}
              onChange={(e) => updateStep(step.id, "waitFor", e.target.checked)}
              className="rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-0 w-3 h-3"
            />
            Wait For Selector
          </label>
        </div>
      </div>

      {/* Nested Steps Area */}
      {step.type === "visit" && (
        <div className="mt-2 pl-3 border-l-2 border-gray-700">
          <StepList
            steps={step.subSteps || []}
            addStep={handleAddSubStep}
            removeStep={handleRemoveSubStep}
            updateStep={handleUpdateSubStep}
            title="Nested Steps"
            addLabel="Add Sub-Step"
          />
        </div>
      )}
    </div>
  );
}
