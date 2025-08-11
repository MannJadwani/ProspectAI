import { Outlet, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/auth";
import { Sun } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const PublicLayout = () => {
  const auth = useAuthStore();

  const toggleTheme = () => {
    const el = document.documentElement;
    el.classList.toggle("dark");
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b bg-[color:hsla(var(--surface))] backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-lg font-semibold story-link">ProspectAI</Link>
            <nav className="hidden sm:flex items-center gap-1">
              <Button asChild variant="ghost" size="sm">
                <Link to="/pricing">Pricing</Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link to="/app">App</Link>
              </Button>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>
              <Sun className="h-4 w-4" />
            </Button>
            {auth.isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button aria-label="Open profile menu" className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{(auth.user?.name || auth.user?.email || "U").slice(0, 1).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{auth.user?.name || "User"}</span>
                      <span className="text-xs text-muted-foreground truncate">{auth.user?.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/app">Go to App</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      auth.logout();
                      toast({ title: "Signed out" });
                    }}
                  >
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link to="/login">Log in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/signup">Sign up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <Outlet />
    </div>
  );
};

export default PublicLayout;



