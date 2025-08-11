const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function mdToHtmlBasic(md: string): string {
  const lines = md.split(/\r?\n/);
  const html: string[] = [];
  let inList = false;
  for (const l of lines) {
    if (!l.trim()) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      continue;
    }
    if (/^######\s+/.test(l)) html.push(`<h6>${escapeHtml(l.replace(/^######\s+/, ""))}</h6>`);
    else if (/^#####\s+/.test(l)) html.push(`<h5>${escapeHtml(l.replace(/^#####\s+/, ""))}</h5>`);
    else if (/^####\s+/.test(l)) html.push(`<h4>${escapeHtml(l.replace(/^####\s+/, ""))}</h4>`);
    else if (/^###\s+/.test(l)) html.push(`<h3>${escapeHtml(l.replace(/^###\s+/, ""))}</h3>`);
    else if (/^##\s+/.test(l)) html.push(`<h2>${escapeHtml(l.replace(/^##\s+/, ""))}</h2>`);
    else if (/^#\s+/.test(l)) html.push(`<h1>${escapeHtml(l.replace(/^#\s+/, ""))}</h1>`);
    else if (/^[-*+]\s+/.test(l)) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${escapeHtml(l.replace(/^[-*+]\s+/, ""))}</li>`);
    } else if (/^\d+\.\s+/.test(l)) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${escapeHtml(l.replace(/^\d+\.\s+/, ""))}</li>`);
    } else if (/^\*\*(.+)\*\*/.test(l)) {
      html.push(`<p>${escapeHtml(l).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>`);
    } else {
      html.push(`<p>${escapeHtml(l)}</p>`);
    }
  }
  if (inList) html.push("</ul>");
  return html.join("\n");
}

export function downloadHtml(filename: string, md: string) {
  const html = mdToHtmlBasic(md);
  const doc = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>Case Study</title><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.2.0/github-markdown-dark.min.css"/></head><body><article class="markdown-body" style="margin:24px auto; max-width: 900px;">${html}</article></body></html>`;
  const blob = new Blob([doc], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
