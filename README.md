# ProspectAI – Single Prospect Assistant

Production-ready React + Vite + Tailwind + shadcn/ui app that guides a single prospect through a 6-step outbound flow: intake, research, discovery questions, web-grounded Q&A, service proposals, case study, and email draft/send.

Tech
- React 18, Vite, TypeScript
- Tailwind CSS, shadcn/ui, lucide-react
- Zustand (state, persisted), react-markdown
- Animations via tailwindcss-animate

Run locally
```bash
npm i
npm run dev
```

Environment (demo-friendly)
Copy .env.example to configure external services. If keys are not provided the app runs in Demo mode and simulates email sending and PDF export.

.env keys
- NEXT_PUBLIC_GOOGLE_API_KEY=
- EMAILJS_SERVICE_ID=
- EMAILJS_TEMPLATE_ID=
- EMAILJS_PUBLIC_KEY=
- EMAILJS_TO_FIELD=to_email

Notes
- All outputs are rendered with sources lists; empty lists are labeled.
- Exactly 6 services are generated.
- HTML export is built-in; PDF export shows a clear notice when unavailable.
- State is preserved between soft navigations via local storage.
