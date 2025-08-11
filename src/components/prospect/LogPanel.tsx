import { useEffect, useRef } from "react";

export function LogPanel({ logs }: { logs: string[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [logs]);
  return (
    <div ref={ref} className="h-40 overflow-auto rounded-md border p-3 text-sm bg-[color:hsla(var(--surface))]">
      <ul className="space-y-1">
        {logs.map((l, i) => (
          <li key={i}>• {l}</li>
        ))}
      </ul>
    </div>
  );
}
