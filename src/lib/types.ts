export type Source = { title: string; url: string };
export type Research = { company: string; briefMd: string; sources: Source[] };
export type QAItem = { question: string; summaryMd: string; sources: Source[] };
export type Pipeline = { researched: boolean; questions: boolean; askedWeb: boolean; services: boolean; caseStudy: boolean; sentEmail: boolean };

export type ProspectMeta = {
  website?: string | null;
  industry?: string | null;
  hq?: string | null;
  notes?: string | null;
};

export interface SessionState {
  companyName: string;
  contactName: string;
  contactEmail: string;
  prospectMeta?: ProspectMeta;
  research?: Research;
  questions: string[];
  qaWeb: QAItem[];
  servicesMd?: string;
  caseStudyMd?: string;
  emailDraft?: { subject: string; body: string };
  pipeline: Pipeline;
}
