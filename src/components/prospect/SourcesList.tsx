import { Source } from "@/lib/types";

export function SourcesList({ sources }: { sources: Source[] }) {
  if (!sources?.length) return <p className="text-sm text-muted-foreground">No sources found.</p>;
  return (
    <ul className="list-disc pl-5 space-y-1">
      {sources.map((s, i) => (
        <li key={i}>
          <a href={s.url} target="_blank" rel="noreferrer" className="story-link">
            {s.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
