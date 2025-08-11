import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Client = {
  id: string;
  companyName: string;
  clientName: string;
  email: string;
  phone?: string;
  linkedin?: string;
  socials?: string[];
  researched?: boolean;
  briefMd?: string;
  caseStudyMd?: string;
};

type ClientsStore = {
  clients: Client[];
  addClient: (c: Client) => void;
  updateClient: (id: string, update: Partial<Client>) => void;
  removeClient: (id: string) => void;
};

const initial: Client[] = [
  {
    id: "demo-1",
    companyName: "Acme Inc.",
    clientName: "Jane Doe",
    email: "jane@acme.com",
    phone: "+1 (555) 010-1010",
    linkedin: "https://www.linkedin.com/in/janedoe",
    socials: ["https://twitter.com/janedoe"],
  },
];

export const useClientsStore = create<ClientsStore>()(
  persist(
    (set, get) => ({
      clients: initial,
      addClient: (c) => set({ clients: [...get().clients, c] }),
      updateClient: (id, update) =>
        set({ clients: get().clients.map((c) => (c.id === id ? { ...c, ...update } : c)) }),
      removeClient: (id) => set({ clients: get().clients.filter((c) => c.id !== id) }),
    }),
    { name: "prospectai_clients" }
  )
);



