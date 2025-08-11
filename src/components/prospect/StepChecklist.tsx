import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Pipeline } from "@/lib/types";

const steps = [
  "Prospect intake",
  "Company research",
  "Discovery questions",
  "Web Q&A",
  "Service proposals",
  "Case study & email",
];

export function StepChecklist({ pipeline, current, onSelect, disabled }: { pipeline: Pipeline; current: number; onSelect: (i: number) => void; disabled?: boolean[] }) {
  const done = [
    true,
    pipeline.researched,
    pipeline.questions,
    pipeline.askedWeb,
    pipeline.services,
    pipeline.caseStudy && pipeline.sentEmail,
  ];
  return (
    <nav aria-label="Steps" className="space-y-2">
      {steps.map((label, i) => {
        const active = current === i;
        const isDisabled = disabled?.[i];
        return (
          <button
            key={label}
            onClick={() => !isDisabled && onSelect(i)}
            aria-current={active}
            aria-disabled={isDisabled}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-md border glass-card",
              active ? "ring-1 ring-primary" : "",
              isDisabled ? "opacity-60 cursor-not-allowed" : "hover-scale"
            )}
          >
            {done[i] ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
            <span className={cn("text-sm", active ? "text-primary" : "text-foreground")}>{i + 1}. {label}</span>
          </button>
        );
      })}
    </nav>
  );
}
