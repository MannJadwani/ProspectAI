import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SessionState, Research, QAItem, Pipeline, ProspectMeta } from "@/lib/types";

type Store = SessionState & {
  setProspect: (companyName: string, contactName: string, contactEmail: string) => void;
  setProspectMeta: (meta: ProspectMeta) => void;
  setResearch: (research: Research) => void;
  setQuestions: (questions: string[]) => void;
  addQAItem: (item: QAItem) => void;
  replaceQAAll: (items: QAItem[]) => void;
  setServicesMd: (md: string) => void;
  setCaseStudyMd: (md: string) => void;
  setEmailDraft: (subject: string, body: string) => void;
  setPipeline: (p: Partial<Pipeline>) => void;
  reset: () => void;
};

const initial: SessionState = {
  companyName: "",
  contactName: "",
  contactEmail: "",
  research: undefined,
  questions: [],
  qaWeb: [],
  servicesMd: undefined,
  caseStudyMd: undefined,
  emailDraft: undefined,
  pipeline: {
    researched: false,
    questions: false,
    askedWeb: false,
    services: false,
    caseStudy: false,
    sentEmail: false,
  },
};

export const useSessionStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initial,
      setProspect: (companyName, contactName, contactEmail) =>
        set({ companyName, contactName, contactEmail }),
      setProspectMeta: (meta) => set({ prospectMeta: meta }),
      setResearch: (research) => set({ research }),
      setQuestions: (questions) => set({ questions }),
      addQAItem: (item) => set({ qaWeb: [...get().qaWeb, item] }),
      replaceQAAll: (items) => set({ qaWeb: items }),
      setServicesMd: (md) => set({ servicesMd: md }),
      setCaseStudyMd: (md) => set({ caseStudyMd: md }),
      setEmailDraft: (subject, body) => set({ emailDraft: { subject, body } }),
      setPipeline: (p) => set({ pipeline: { ...get().pipeline, ...p } }),
      reset: () => set(initial),
    }),
    { name: "prospectai_session" }
  )
);
