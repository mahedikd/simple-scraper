import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrapeStep } from "@/types";
import { StepItem } from "./StepItem";

interface StepListProps {
  steps: ScrapeStep[];
  addStep: () => void;
  removeStep: (id: string) => void;
  updateStep: (id: string, field: keyof ScrapeStep, value: any) => void;
  title?: string;
  addLabel?: string;
}

export function StepList({
  steps,
  addStep,
  removeStep,
  updateStep,
  title = "Scraping Steps",
  addLabel = "Add Step",
}: StepListProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label className="uppercase tracking-wider text-xs text-gray-400">{title}</Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={addStep}
          className="h-auto p-0 text-xs text-blue-400 hover:text-blue-300 hover:bg-transparent"
        >
          <PlusCircle className="w-3 h-3 mr-1" />
          {addLabel}
        </Button>
      </div>

      <div className="space-y-3">
        {steps.map((step) => (
          <StepItem key={step.id} step={step} removeStep={removeStep} updateStep={updateStep} />
        ))}
      </div>
    </div>
  );
}
