import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Landing = () => {
  return (
    <div className="container mx-auto min-h-[70vh] flex flex-col items-center justify-center text-center gap-6 py-10">
      <h1 className="text-3xl font-semibold">ProspectAI</h1>
      <p className="text-muted-foreground max-w-xl">
        A streamlined assistant for research-backed outbound: research, discovery questions, web-grounded Q&A, service proposals,
        and client-ready case studies.
      </p>
      <div className="flex gap-3">
        <Button asChild>
          <Link to="/signup">Get started</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  );
};

export default Landing;



