import { Progress } from "@/components/ui/progress";

export function ProgressWithLabel({ value, label }: { value: number; label: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <Progress value={value} aria-valuenow={value} aria-label={label} />
    </div>
  );
}
