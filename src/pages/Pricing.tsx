import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "/mo",
    highlight: false,
    features: [
      "Single prospect flow",
      "Company research (Gemini)",
      "10 discovery questions",
      "Web-grounded Q&A (5 questions)",
      "Basic case study export (HTML/PDF)",
    ],
    cta: "Get started",
    to: "/signup",
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    highlight: true,
    features: [
      "Unlimited prospects",
      "Faster model (Gemini 1.5/2.5)",
      "Web-grounded Q&A (unlimited)",
      "Service proposals (x6)",
      "Email drafts + send integration",
      "Priority support",
    ],
    cta: "Upgrade",
    to: "/signup",
  },
  {
    name: "Enterprise",
    price: "Contact",
    period: "",
    highlight: false,
    features: [
      "SSO + role-based access",
      "Custom prompts & models",
      "Private data connectors",
      "Usage analytics & SLAs",
      "Security review & DPA",
    ],
    cta: "Talk to sales",
    to: "/signup",
  },
];

const Pricing = () => {
  return (
    <div className="container mx-auto py-10 h-[100vh] flex flex-col justify-center items-center">
      <div className="mb-10 text-center">
        <h1 className="text-2xl font-semibold">Pricing</h1>
        <p className="text-sm text-muted-foreground mt-2">Simple plans that scale as you do.</p>
      </div>

      <div className="w-full">
       <div className="h-full grid gap-6 md:grid-cols-3 justify-center items-center">
       {tiers.map((t) => (
          <Card key={t.name} className={`glass-card relative ${t.highlight ? "ring-1 ring-primary" : ""}`}>
            {t.highlight && (
              <Badge className="absolute -top-2 left-4" variant="default">Popular</Badge>
            )}
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                <span>{t.name}</span>
                <span className="text-xl font-semibold">
                  {t.price}
                  <span className="text-xs text-muted-foreground ml-1">{t.period}</span>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm mb-4">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span>•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full" variant={t.highlight ? "default" : "secondary"}>
                <Link to={t.to}>{t.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
       </div>
      </div>
    </div>
  );
};

export default Pricing;


