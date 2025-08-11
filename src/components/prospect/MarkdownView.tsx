import ReactMarkdown from "react-markdown";

export function MarkdownView({ md }: { md?: string }) {
  if (!md) return <p className="text-sm text-muted-foreground">No content available.</p>;
  return (
    <div className="prose prose-invert max-w-none">
      <ReactMarkdown>{md}</ReactMarkdown>
    </div>
  );
}
