import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { StepChecklist } from "@/components/prospect/StepChecklist";
import { MarkdownView } from "@/components/prospect/MarkdownView";
import { SourcesList } from "@/components/prospect/SourcesList";
import { ProgressWithLabel } from "@/components/prospect/ProgressWithLabel";
import { LogPanel } from "@/components/prospect/LogPanel";
import { useSessionStore } from "@/store/session";
import { askWeb, enrichProspectIntake, exportPdf, generateCaseStudy, generateEmailDraft, generateQuestions, isDemo, polishText, proposeServices, researchCompany, sendEmail } from "@/lib/api";
import { QAItem } from "@/lib/types";
import { downloadHtml } from "@/lib/download";
import { Mail, Play, Sparkles, Download, FileDown, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Index = () => {
  const s = useSessionStore();
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const toggleTheme = () => {
    const el = document.documentElement;
    el.classList.toggle("dark");
  };

  const disabled = [
    false,
    !(s.companyName && s.contactName && emailRegex.test(s.contactEmail)),
    !s.pipeline.researched,
    !s.pipeline.questions,
    !s.pipeline.askedWeb,
    !(s.pipeline.services && s.pipeline.caseStudy),
  ];

  const onSaveProspect = () => {
    if (!s.companyName || !s.contactName || !emailRegex.test(s.contactEmail)) {
      toast({ title: "Invalid input", description: "Please provide company, contact, and a valid email." });
      return;
    }
    toast({ title: "Prospect saved" });
    void (async () => {
      setLoading(true);
      try {
        const r = await enrichProspectIntake({ companyName: s.companyName, contactName: s.contactName, contactEmail: s.contactEmail });
        if (r) {
          s.setProspect(r.companyName, r.contactName, r.contactEmail);
          // optional metadata
          // @ts-ignore store may not have meta setter in persisted sessions older than this change
          if (typeof (s as any).setProspectMeta === "function") (s as any).setProspectMeta(r.meta);
          toast({ title: "Prospect enriched" });
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  };

  const doResearch = async () => {
    try {
      setLoading(true);
      const res = await researchCompany(s.companyName);
      s.setResearch({ company: s.companyName, briefMd: res.briefMd, sources: res.sources });
      s.setPipeline({ researched: true });
      toast({ title: "Research complete" });
    } finally {
      setLoading(false);
    }
  };

  const doQuestions = async () => {
    if (!s.research?.briefMd) return;
    setLoading(true);
    try {
      const qs = await generateQuestions(s.research.briefMd);
      s.setQuestions(qs);
      s.setPipeline({ questions: true });
      toast({ title: "Generated 10 questions" });
    } finally {
      setLoading(false);
    }
  };

  const doAskWeb = async () => {
    setLoading(true);
    setLogs([]);
    const items: QAItem[] = [];
    try {
      for (let i = 0; i < s.questions.length; i++) {
        const q = s.questions[i];
        const item = await askWeb(s.companyName, q);
        items.push(item);
        setLogs((L) => [...L, `Answered Q ${i + 1}/${s.questions.length}: ${q}`]);
        s.replaceQAAll(items);
      }
      s.setPipeline({ askedWeb: true });
      toast({ title: "Web Q&A complete" });
    } finally {
      setLoading(false);
    }
  };

  const doServices = async () => {
    if (!s.research?.briefMd) return;
    setLoading(true);
    try {
      const r = await proposeServices(s.research.briefMd, s.qaWeb);
      s.setServicesMd(r.servicesMd);
      s.setPipeline({ services: true });
      toast({ title: "Proposals ready" });
    } finally {
      setLoading(false);
    }
  };

  const buildCaseStudy = () => {
    if (!s.servicesMd || s.qaWeb.length === 0) {
      toast({ title: "Missing data", description: "Run web Q&A and proposals first." });
      return;
    }
    void (async () => {
      setLoading(true);
      try {
        const r = await generateCaseStudy({
          companyName: s.companyName,
          contactName: s.contactName,
          contactEmail: s.contactEmail,
          briefMd: s.research?.briefMd,
          qaWeb: s.qaWeb,
          servicesMd: s.servicesMd,
        });
        s.setCaseStudyMd(r.caseStudyMd);
        s.setPipeline({ caseStudy: true });
        toast({ title: "Case study generated" });
      } finally {
        setLoading(false);
      }
    })();
  };

  const doPolish = async () => {
    if (!s.caseStudyMd) return;
    setLoading(true);
    try {
      const r = await polishText(s.caseStudyMd);
      s.setCaseStudyMd(r.text);
      toast({ title: "Polished" });
    } finally {
      setLoading(false);
    }
  };

  const draftEmail = () => {
    const lines = s.qaWeb.slice(0, 8).map((q) => `${q.summaryMd.split(". ")[0]}.`);
    void (async () => {
      setLoading(true);
      try {
        const r = await generateEmailDraft({ contactName: s.contactName, companyName: s.companyName, signals: lines });
        s.setEmailDraft(r.subject, r.body);
      } finally {
        setLoading(false);
      }
    })();
  };

  const sendDraft = async () => {
    if (!s.emailDraft) return;
    setLoading(true);
    try {
      const r = await sendEmail({ toEmail: s.contactEmail, subject: s.emailDraft.subject, body: s.emailDraft.body });
      if (r.ok) {
        s.setPipeline({ sentEmail: true });
        toast({ title: r.demo ? "Email sent (demo mode)" : "Email sent" });
      } else {
        toast({ title: "Send failed", description: r.error || "Unknown error" });
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadHtmlNow = () => {
    if (!s.caseStudyMd) return;
    downloadHtml(`case-study-${s.companyName || "prospect"}.html`, s.caseStudyMd);
  };

  const downloadPdfNow = async () => {
    if (!s.caseStudyMd) return;
    const html = s.caseStudyMd;
    const r = await exportPdf(html);
    if (!r.ok && r.status === 501) toast({ title: "PDF export unavailable" });
  };

  return (
    <div className="min-h-screen">
      <main className="container mx-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 xl:col-span-3">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <StepChecklist pipeline={s.pipeline} current={current} onSelect={setCurrent} disabled={disabled} />
            </CardContent>
          </Card>
        </aside>

        <section className="lg:col-span-8 xl:col-span-9 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Step {current + 1}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {current === 0 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="company">Company</Label>
                    <Input id="company" value={s.companyName} onChange={(e) => s.setProspect(e.target.value, s.contactName, s.contactEmail)} placeholder="Acme Inc." />
                  </div>
                  <div>
                    <Label htmlFor="contact">Contact</Label>
                    <Input id="contact" value={s.contactName} onChange={(e) => s.setProspect(s.companyName, e.target.value, s.contactEmail)} placeholder="Jane Doe" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={s.contactEmail} onChange={(e) => s.setProspect(s.companyName, s.contactName, e.target.value)} placeholder="jane@acme.com" />
                  </div>
                  <div className="sm:col-span-2 flex gap-3">
                    <Button onClick={onSaveProspect} disabled={loading} aria-label="Save Prospect">
                      <Play className="h-4 w-4 mr-2" /> Save Prospect
                    </Button>
                    <Button variant="secondary" onClick={() => setCurrent(1)} disabled={disabled[1]}>Continue</Button>
                  </div>
                </div>
              )}

              {current === 1 && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Button onClick={doResearch} disabled={loading} aria-label="Research company">
                      <Sparkles className="h-4 w-4 mr-2" /> Research company
                    </Button>
                    <Button variant="secondary" onClick={() => setCurrent(2)} disabled={disabled[2]}>Next</Button>
                  </div>
                  {s.research && (
                    <div className="space-y-4">
                      <MarkdownView md={s.research.briefMd} />
                      <Separator />
                      <div>
                        <h3 className="text-sm font-medium mb-2">Sources</h3>
                        <SourcesList sources={s.research.sources} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {current === 2 && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Button onClick={doQuestions} disabled={loading || !s.research} aria-label="Generate questions">
                      <Sparkles className="h-4 w-4 mr-2" /> Generate questions
                    </Button>
                    <Button variant="secondary" onClick={() => setCurrent(3)} disabled={disabled[3]}>Next</Button>
                  </div>
                  {s.questions.length > 0 && (
                    <ol className="list-decimal pl-5 space-y-1">
                      {s.questions.map((q, i) => <li key={i}>{q}</li>)}
                    </ol>
                  )}
                </div>
              )}

              {current === 3 && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Button onClick={doAskWeb} disabled={loading || s.questions.length === 0} aria-label="Ask on the web">
                      <Sparkles className="h-4 w-4 mr-2" /> Ask on the web
                    </Button>
                    <Button variant="secondary" onClick={() => setCurrent(4)} disabled={disabled[4]}>Next</Button>
                  </div>
                  {s.questions.length > 0 && (
                    <ProgressWithLabel value={s.qaWeb.length ? (s.qaWeb.length / s.questions.length) * 100 : 0} label={`Asking Q ${Math.min(s.qaWeb.length, s.questions.length)}/${s.questions.length}`} />
                  )}
                  <LogPanel logs={logs} />
                  <div className="space-y-6">
                    {s.qaWeb.map((qa, i) => (
                      <div key={i} className="p-4 rounded-md border">
                        <h4 className="font-medium mb-2">Q{i + 1}. {qa.question}</h4>
                        <MarkdownView md={qa.summaryMd} />
                        <div className="mt-3">
                          <SourcesList sources={qa.sources} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {current === 4 && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Button onClick={doServices} disabled={loading || s.qaWeb.length === 0} aria-label="Propose services">
                      <Sparkles className="h-4 w-4 mr-2" /> Propose services
                    </Button>
                    <Button variant="secondary" onClick={() => setCurrent(5)} disabled={!s.servicesMd}>Next</Button>
                  </div>
                  {s.servicesMd && (
                    <div className="grid md:grid-cols-2 gap-4">
                      {s.servicesMd.split(/\n### /).filter(Boolean).map((block, i) => (
                        <Card key={i} className="glass-card">
                          <CardHeader>
                            <CardTitle className="text-sm">{block.split("\n")[0].replace(/^Service/, "Service")}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <MarkdownView md={"### " + block} />
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {current === 5 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <Button onClick={buildCaseStudy} disabled={loading} aria-label="Build case study">
                      <Sparkles className="h-4 w-4 mr-2" /> Build case study
                    </Button>
                    <Button variant="secondary" onClick={doPolish} disabled={loading || !s.caseStudyMd}>Polish</Button>
                    <Button variant="secondary" onClick={downloadHtmlNow} disabled={!s.caseStudyMd}>
                      <Download className="h-4 w-4 mr-2" /> Download HTML
                    </Button>
                    <Button variant="secondary" onClick={downloadPdfNow} disabled={!s.caseStudyMd}>
                      <FileDown className="h-4 w-4 mr-2" /> Download PDF
                    </Button>
                  </div>
                  {s.caseStudyMd && <MarkdownView md={s.caseStudyMd} />}
                  <Separator />
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <Button onClick={draftEmail} disabled={!s.caseStudyMd} aria-label="Draft email">
                        <Mail className="h-4 w-4 mr-2" /> Draft email
                      </Button>
                      <Button variant="secondary" onClick={sendDraft} disabled={loading || !s.emailDraft}>Send email</Button>
                    </div>
                    {s.emailDraft && (
                      <div className="space-y-3">
                        <div>
                          <Label>Subject</Label>
                          <Input value={s.emailDraft.subject} onChange={(e) => s.setEmailDraft(e.target.value, s.emailDraft?.body || "")} />
                        </div>
                        <div>
                          <Label>Body</Label>
                          <textarea className="w-full min-h-[180px] p-3 rounded-md bg-background border" value={s.emailDraft.body} onChange={(e) => s.setEmailDraft(s.emailDraft?.subject || "", e.target.value)} />
                        </div>
                  </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
      {loading && (
        <div className="fixed bottom-4 right-4 z-50 pointer-events-none" role="status" aria-live="polite">
          <div className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-md border bg-background shadow-md">
            <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
            <span className="text-sm text-muted-foreground">Working…</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
