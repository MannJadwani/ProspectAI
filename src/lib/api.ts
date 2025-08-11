import { QAItem, Research, ProspectMeta } from "@/lib/types";
import { mdToHtmlBasic } from "@/lib/download";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

export const isDemo = false;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const sampleSources = (q?: string) => [
  { title: `Overview${q ? `: ${q}` : ""}`, url: "https://example.com/overview" },
  { title: "Press release", url: "https://example.com/press" },
];

// ------------------------------
// Gemini client helpers
// ------------------------------

const GOOGLE_API_KEY: string | undefined = (import.meta as any)?.env?.VITE_GOOGLE_API_KEY;
console.log("GOOGLE_API_KEY", import.meta.env.VITE_GOOGLE_API_KEY);
let genAI: GoogleGenerativeAI | null = null;
function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    if (!GOOGLE_API_KEY) {
      throw new Error("Missing Google API key (VITE_GOOGLE_API_KEY or NEXT_PUBLIC_GOOGLE_API_KEY)");
    }
    genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
  }
  return genAI;
}

function getModel(useSearchGrounding: boolean) {
  const client = getGenAI();
  const base = {
    model: "gemini-2.5-pro",
    ...(useSearchGrounding ? { tools: [{ googleSearch: {} }] } : {}),
  } as const;
  return client.getGenerativeModel(base);
}

async function generateText(prompt: string, useSearchGrounding = false): Promise<string> {
  try {
    const model = getModel(useSearchGrounding);
    const res = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        topP: 0.9,
        topK: 40,
        // Gemini 2.5: use a supported mime type; prompt still asks for Markdown format.
        responseMimeType: "text/plain",
        maxOutputTokens: 4096,
      },
    });
    const text = res.response.text();
    return text;
  } catch (err) {
    console.warn("Gemini text generation failed; falling back to demo output:", err);
    return "Generation unavailable. Please configure Google API key.";
  }
}

async function generateJson<T>(prompt: string, schema: any, useSearchGrounding = false): Promise<T> {
  try {
    const model = getModel(useSearchGrounding);
    const generationConfig = useSearchGrounding
      ? { temperature: 0.2, topP: 0.9, topK: 40, maxOutputTokens: 4096 }
      : { temperature: 0.2, topP: 0.9, topK: 40, responseMimeType: "application/json", responseSchema: schema, maxOutputTokens: 4096 };

    const res = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig,
    });
    const text = await res.response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      const cleaned = text.replace(/^```json\n?|```$/g, "");
      return JSON.parse(cleaned) as T;
    }
  } catch (err) {
    console.warn("Gemini JSON generation failed; falling back to demo output:", err);
    throw err;
  }
}

// ------------------------------
// Real implementations backed by Gemini
// ------------------------------

export async function researchCompany(company: string): Promise<{ briefMd: string; sources: { title: string; url: string }[] }> {
  const prompt = buildCompanyResearchPrompt(company);
  const schema = {
    type: SchemaType.OBJECT,
    properties: {
      briefMd: { type: SchemaType.STRING },
      sources: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: { title: { type: SchemaType.STRING }, url: { type: SchemaType.STRING } },
          required: ["title", "url"],
        },
      },
    },
    required: ["briefMd", "sources"],
  } as const;

  try {
    const data = await generateJson<{ briefMd: string; sources: { title: string; url: string }[] }>(prompt, schema, true);
    return data;
  } catch {
    await wait(800);
    const briefMd = `# ${company} snapshot\n\n${company} operates in a competitive market with recent focus on AI-enabled efficiency. Key signals include product expansion, hiring in data, and ecosystem partnerships.`;
    return { briefMd, sources: sampleSources() };
  }
}

export async function generateQuestions(briefMd: string): Promise<string[]> {
  const prompt = buildDiscoveryQuestionsPrompt("the company", briefMd);
  const schema = { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } } as const;
  try {
    const arr = await generateJson<string[]>(prompt, schema, true);
    return (arr || []).filter(Boolean).slice(0, 10);
  } catch {
    await wait(600);
    const base = [
      "What KPIs define success this quarter?",
      "Where are the primary efficiency bottlenecks?",
      "How is data quality impacting execution?",
      "Which workflows are most repetitive?",
      "What integration gaps slow teams down?",
      "How are compliance and risk managed?",
      "What internal AI efforts exist today?",
      "Where do customers experience friction?",
      "What buy-in is needed for automation?",
      "How will success be measured post-launch?",
    ];
    return base.slice(0, 10);
  }
}

export async function askWeb(company: string, question: string): Promise<QAItem> {
  const prompt = buildWebGroundedQAPrompt(company, question);
  const schema = {
    type: SchemaType.OBJECT,
    properties: {
      question: { type: SchemaType.STRING },
      summaryMd: { type: SchemaType.STRING },
      sources: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: { title: { type: SchemaType.STRING }, url: { type: SchemaType.STRING } },
          required: ["title", "url"],
        },
      },
    },
    required: ["summaryMd", "sources"],
  } as const;
  try {
    const data = await generateJson<{ question?: string; summaryMd: string; sources: { title: string; url: string }[] }>(prompt, schema, true);
    return { question, summaryMd: data.summaryMd, sources: data.sources };
  } catch {
    await wait(500);
    const summaryMd = `**Finding:** ${company} shows public signals related to "${question}" including leadership posts and hiring trends. Opportunities exist to streamline analysis and reporting with AI tools.`;
    return { question, summaryMd, sources: sampleSources(question) };
  }
}

export async function proposeServices(briefMd: string, qaWeb: QAItem[]): Promise<{ servicesMd: string }> {
  const prompt = buildServiceProposalsPrompt(briefMd, qaWeb);
  try {
    const servicesMd = await generateText(prompt, true);
    return { servicesMd };
  } catch {
    await wait(700);
    const make = (i: number) =>
      `### Service ${i}: AI Initiative ${i}

**Business problem:** Fragmented data slows decisions.

**Proposed solution:** Unified AI assistant across tools.

**Integration points:** CRM, docs, chat.

**Expected impact:** Faster cycles, higher win rates.

**Effort:** M

**Risks & mitigations:** Change mgmt, phased rollout.`;
    const servicesMd = Array.from({ length: 6 }, (_, i) => make(i + 1)).join("\n\n");
    return { servicesMd };
  }
}

export async function polishText(caseStudyMd: string): Promise<{ text: string }> {
  const prompt = buildPolishCaseStudyPrompt(caseStudyMd);
  try {
    const text = await generateText(prompt, true);
    return { text };
  } catch {
    await wait(500);
    return { text: caseStudyMd + "\n\n_Polished for clarity and concision._" };
  }
}

export async function generateEmailDraft(args: { contactName: string; companyName: string; signals: string[] }): Promise<{ subject: string; body: string }> {
  const prompt = buildEmailDraftPrompt(args.contactName, args.companyName, args.signals);
  const schema = {
    type: SchemaType.OBJECT,
    properties: { subject: { type: SchemaType.STRING }, body: { type: SchemaType.STRING } },
    required: ["subject", "body"],
  } as const;
  try {
    const r = await generateJson<{ subject: string; body: string }>(prompt, schema, true);
    return r;
  } catch {
    const lines = args.signals.slice(0, 5).map((s) => `• ${s}`).join("\n");
    return {
      subject: `${args.companyName}: ideas to accelerate AI impact`,
      body: `Hi ${args.contactName.split(" ")[0]},\n\nBased on recent public signals, a few opportunities stood out:\n${lines}\n\nIf useful, I can share a quick 30/60/90 to test impact. Open to a brief chat?\n\nBest,`,
    };
  }
}

export async function generateCaseStudy(args: {
  companyName: string;
  contactName: string;
  contactEmail: string;
  briefMd?: string;
  qaWeb: QAItem[];
  servicesMd: string;
}): Promise<{ caseStudyMd: string }> {
  const prompt = buildCaseStudyPrompt(
    args.companyName,
    args.contactName,
    args.contactEmail,
    args.briefMd ?? "",
    args.qaWeb,
    args.servicesMd
  );
  try {
    const caseStudyMd = await generateText(prompt, false);
    return { caseStudyMd };
  } catch {
    // Fallback to local assembly similar to previous implementation
    const signals = args.qaWeb
      .slice(0, 6)
      .map((q) => `- ${q.summaryMd.split(". ")[0]}.`)
      .join("\n");
    const md = `# Case Study: ${args.companyName}\n\n**Contact:** ${args.contactName} • ${args.contactEmail}\n\n## Company Snapshot\n\n${args.briefMd || ""}\n\n## Discovered Signals\n\n${signals}\n\n## Proposed AI Initiatives\n\n${args.servicesMd}\n\n## 30/60/90 Roadmap\n\n- 30: Align stakeholders, define KPIs\n- 60: Pilot top use cases\n- 90: Scale and measure impact\n\n## Expected Outcomes\n\n- Efficiency gains\n- Faster decisions\n- Improved CX`;
    return { caseStudyMd: md };
  }
}

export async function sendEmail(args: { toEmail: string; subject: string; body: string; caseStudyMdB64?: string }): Promise<{ ok: boolean; error?: string; demo?: boolean }> {
  await wait(600);
  if (isDemo) return { ok: true, demo: true };
  return { ok: false, error: "Email service not configured" };
}

export async function exportPdf(markdown: string): Promise<{ ok: boolean; status: number; data?: ArrayBuffer }> {
  try {
    const bodyHtml = mdToHtmlBasic(markdown);
    const docHtml = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title>Case Study</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.2.0/github-markdown-light.min.css"/>
    <style>
      @page { size: A4; margin: 16mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .markdown-body { max-width: 100%; }
      h1, h2, h3 { page-break-after: avoid; }
      pre, blockquote, table { page-break-inside: avoid; }
    </style>
  </head>
  <body>
    <article class="markdown-body" style="margin:0 auto;">
      ${bodyHtml}
    </article>
    <script>
      window.onload = () => { setTimeout(() => { window.print(); }, 100); };
    </script>
  </body>
</html>`;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      return { ok: false, status: 500 };
    }
    printWindow.document.open();
    printWindow.document.write(docHtml);
    printWindow.document.close();
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500 };
  }
}

// ------------------------------
// Prompt builders (expanded for longer outputs)
// ------------------------------

export function buildProspectIntakePrompt(companyName: string, contactName: string, contactEmail: string): string {
  return [
    "System: You are a precise SDR data assistant. Normalize inputs and enrich minimally without hallucinations.",
    "User: Given:",
    `- company_name: "${companyName}"`,
    `- contact_name: "${contactName}"`,
    `- contact_email: "${contactEmail}"`,
    "",
    "Tasks:",
    "1) Normalize company and contact names (proper casing, remove emojis).",
    "2) If confidently inferable from highly reliable public info, return website (homepage only), industry (concise, e.g., 'Fintech – Payments'), and HQ city/state/country.",
    "3) Validate email format strictly; if invalid or uncertain, keep original in contactEmail and set a note explaining why.",
    "4) In notes (1–2 sentences, ~25–40 words), add any safe, uncontroversial context such as what the company likely sells, target segment, or geography. Do not include speculative revenue, employee counts, or private data.",
    "",
    "Output JSON exactly:",
    "{",
    '  "companyName": string,',
    '  "contactName": string,',
    '  "contactEmail": string,',
    '  "website": string | null,',
    '  "industry": string | null,',
    '  "hq": string | null,',
    '  "notes": string | null',
    "}",
  ].join("\n");
}

export function buildCompanyResearchPrompt(companyName: string): string {
  return [
    "System: You are an analyst. Produce a decision-useful briefing grounded in recent, public information.",
    `User: Research the company "${companyName}" and deliver:`,
    "- briefMd: 220–320 words in Markdown. Cover: core business model, primary products, go-to-market motion, customer segments, notable partnerships, recent launches, hiring or org signals (especially data/AI roles), compliance/regulatory context where relevant, and any stated AI strategy. Prefer concrete facts with dates.",
    "- Include a final 3–5 bullet list of near-term signals (hiring, releases, partnerships) with month/year in parentheses.",
    "- sources: 3–8 high-quality public URLs with short descriptive titles. Prefer the company site, recent newsroom posts, official blogs, reputable news, or filings.",
    "",
    "Output JSON exactly:",
    "{",
    '  "briefMd": string,',
    '  "sources": [{ "title": string, "url": string }]',
    "}",
  ].join("\n");
}

export function buildDiscoveryQuestionsPrompt(companyName: string, briefMd: string): string {
  return [
    "System: You are a sales discovery expert.",
    "User: Using this briefing (Markdown):",
    "---",
    briefMd,
    "---",
    `Generate ten crisp, specific discovery questions tailored to "${companyName}" to uncover goals, constraints, risks, integrations, KPIs, change management, data quality, and adoption.`,
    "- Make them business-outcome oriented and implementation-aware.",
    "- Avoid yes/no. Avoid duplicates. Each question should be 12–20 words.",
    "",
    "Output JSON exactly:",
    "[\"question 1\", \"question 2\", ..., \"question 10\"]",
  ].join("\n");
}

export function buildWebGroundedQAPrompt(companyName: string, question: string): string {
  return [
    "System: You are a web-grounded researcher. Cite every claim with trustworthy, recent sources.",
    `User: Company: "${companyName}"`,
    `Question: "${question}"`,
    "",
    "Tasks:",
    "1) Search recent public sources (prefer last 12–18 months).",
    "2) Write a single Markdown paragraph of 180–260 words that directly answers the question with dated evidence. If evidence is weak or conflicting, say so and suggest the most likely sources to verify (e.g., 10-K/annual report, product docs, engineering blog).",
    "3) Provide 3–8 sources with descriptive titles and direct URLs; include publication or update month/year in the title text when known.",
    "",
    "Output JSON exactly:",
    "{",
    `  "question": "${question}",`,
    '  "summaryMd": string,',
    '  "sources": [{ "title": string, "url": string }]',
    "}",
  ].join("\n");
}

export function buildServiceProposalsPrompt(briefMd: string, qaWeb: QAItem[]): string {
  const qaWebJson = JSON.stringify(qaWeb, null, 2);
  return [
    "System: You are a consulting partner. Propose actionable, outcome-led AI initiatives rooted in the inputs.",
    "User: Inputs:",
    "- Briefing (Markdown):",
    "---",
    briefMd,
    "---",
    "- Q&A (array of items with question, summaryMd, sources):",
    qaWebJson,
    "",
    "Deliver exactly 6 initiatives in Markdown. For each, use the template with rich detail:",
    "",
    "### Service {i}: {clear, outcome-oriented title}",
    "**Business problem:** {what pain, why it matters, who is affected; 2–3 sentences}",
    "**Proposed solution:** {what we’ll build/change; high-level architecture/process; 3–5 sentences}",
    "**Integration points:** {systems/teams and touchpoints; e.g., CRM, data warehouse, BI, ticketing}",
    "**KPIs & measurement:** {3–5 measurable metrics with baseline→target deltas if relevant}",
    "**Expected impact:** {quantified outcomes or ranges; timeline to first value}",
    "**Effort:** {S/M/L with a 4–8 week band and key dependencies}",
    "**Risks & mitigations:** {top risks and how to de-risk; pilot/guardrails}",
    "",
    "Return a single Markdown string only (no JSON), concatenating all six sections. Total length target: 600–900 words.",
  ].join("\n");
}

export function buildCaseStudyPrompt(
  companyName: string,
  contactName: string,
  contactEmail: string,
  briefMd: string,
  qaWeb: QAItem[],
  servicesMd: string
): string {
  const qaWebJson = JSON.stringify(qaWeb, null, 2);
  return [
    "System: You produce concise client-ready case studies in Markdown.",
    "User: Build a case study for:",
    `- Company: "${companyName}"`,
    `- Contact: "${contactName}" • "${contactEmail}"`,
    "- Company Snapshot (Markdown):",
    "---",
    briefMd,
    "---",
    "- Signals (take the 6 most decision-relevant from Q&A; 1 line each, include month/year if known):",
    qaWebJson,
    "- Proposed AI Initiatives (Markdown, exactly the six from prior step):",
    "---",
    servicesMd,
    "---",
    "",
    "Produce Markdown with sections:",
    `# Case Study: ${companyName}`,
    `**Contact:** ${contactName} • ${contactEmail}`,
    "",
    "## Company Snapshot",
    "{brief}",
    "",
    "## Discovered Signals",
    "- {signal 1}",
    "- {signal 2}",
    "- {signal 3}",
    "- {signal 4}",
    "- {signal 5}",
    "- {signal 6}",
    "",
    "## Proposed AI Initiatives",
    "{servicesMd}",
    "",
    "## 30/60/90 Roadmap",
    "- 30: Align stakeholders, define KPIs, confirm data availability, draft success criteria",
    "- 60: Pilot top use cases, instrument metrics, collect qualitative feedback, address gaps",
    "- 90: Scale and measure impact; playbook rollout; establish MLOps/monitoring and governance",
    "",
    "## Expected Outcomes",
    "- {3–5 concise, outcome-focused bullets with quantitative targets where possible}",
    "",
    "Target total length: 700–1,100 words. Return Markdown only.",
  ].join("\n");
}

export function buildPolishCaseStudyPrompt(caseStudyMd: string): string {
  return [
    "System: You are a copy editor for executive audiences.",
    "User: Improve clarity, brevity, and flow of this Markdown. Preserve structure, meaning, dates, and any links. Use precise language, remove fluff, and strengthen topic sentences. Keep headings intact. Return Markdown only.",
    "---",
    caseStudyMd,
    "---",
  ].join("\n");
}

export function buildEmailDraftPrompt(contactName: string, companyName: string, signals: string[]): string {
  const signalsList = signals.map((s) => `• ${s}`).join("\n");
  return [
    "System: You write concise outbound emails that reference public signals and propose value.",
    `User: Draft a first-touch email to "${contactName}" at "${companyName}" based on these inputs:`,
    "- Signals (bullets, derived from Q&A):",
    signalsList || "-",
    "- Offer to share a 30/60/90 to test impact quickly.",
    "",
    "Constraints:",
    "- Subject: specific and value-led, <= 65 chars.",
    "- Body: 130–190 words, friendly-professional tone, first person singular.",
    "- Include 4–6 bullet points referencing the signals (no links in bullets).",
    "- One clear CTA for a brief chat with two optional time windows.",
    "- Avoid attachments and jargon; keep to one screen on mobile.",
    "",
    "Output JSON exactly:",
    "{",
    '  "subject": string,',
    '  "body": string',
    "}",
  ].join("\n");
}

export const PromptBuilders = {
  buildProspectIntakePrompt,
  buildCompanyResearchPrompt,
  buildDiscoveryQuestionsPrompt,
  buildWebGroundedQAPrompt,
  buildServiceProposalsPrompt,
  buildCaseStudyPrompt,
  buildPolishCaseStudyPrompt,
  buildEmailDraftPrompt,
};

export async function enrichProspectIntake(args: {
  companyName: string;
  contactName: string;
  contactEmail: string;
}): Promise<{ companyName: string; contactName: string; contactEmail: string; meta: ProspectMeta } | null> {
  const prompt = buildProspectIntakePrompt(args.companyName, args.contactName, args.contactEmail);
  const schema = {
    type: SchemaType.OBJECT,
    properties: {
      companyName: { type: SchemaType.STRING },
      contactName: { type: SchemaType.STRING },
      contactEmail: { type: SchemaType.STRING },
      website: { type: SchemaType.STRING },
      industry: { type: SchemaType.STRING },
      hq: { type: SchemaType.STRING },
      notes: { type: SchemaType.STRING },
    },
    required: ["companyName", "contactName", "contactEmail"],
  } as const;
  try {
    const r = await generateJson<any>(prompt, schema, true);
    const meta: ProspectMeta = {
      website: r.website ?? null,
      industry: r.industry ?? null,
      hq: r.hq ?? null,
      notes: r.notes ?? null,
    };
    return {
      companyName: r.companyName,
      contactName: r.contactName,
      contactEmail: r.contactEmail,
      meta,
    };
  } catch (e) {
    console.warn("Prospect enrichment failed", e);
    return null;
  }
}