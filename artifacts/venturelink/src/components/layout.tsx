import { Link, useLocation } from "wouter";
import { Briefcase, Users, UserCircle, LayoutDashboard, Search, Inbox, Menu } from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navigation = [
    { name: "Explore", href: "/", icon: Search },
    { name: "Startups", href: "/startups", icon: Briefcase },
    { name: "Investors", href: "/investors", icon: Users },
    { name: "Entrepreneurs", href: "/entrepreneurs", icon: UserCircle },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Connections", href: "/connections", icon: Inbox },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 hidden md:flex">
            <Link href="/" className="flex items-center gap-2 mr-6 font-display font-bold text-lg tracking-tight">
              <div className="h-6 w-6 bg-primary rounded-sm rotate-45 flex items-center justify-center">
                <div className="h-2 w-2 bg-background rounded-full -rotate-45" />
              </div>
              VentureLink
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition-colors hover:text-foreground/80 ${
                    location === item.href ? "text-foreground font-semibold" : "text-foreground/60"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="mr-2 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
              <Link href="/" className="flex items-center gap-2 mb-8 font-display font-bold text-lg tracking-tight">
                <div className="h-6 w-6 bg-primary rounded-sm rotate-45 flex items-center justify-center">
                  <div className="h-2 w-2 bg-background rounded-full -rotate-45" />
                </div>
                VentureLink
              </Link>
              <div className="flex flex-col space-y-3">
                {navigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 text-sm font-medium ${
                      location === item.href ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <div className="w-full flex-1 md:w-auto md:flex-none">
              {/* Search could go here */}
            </div>
            <nav className="flex items-center gap-2">
              <Link href="/onboarding">
                <Button variant="outline" size="sm">Get Started</Button>
              </Link>
              <Link href="/profile/1">
                <Button size="sm">Profile</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
      
      <footer className="border-t py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built for bold founders and the capital that backs them.
          </p>
        </div>
      </footer>
    </div>
  );
}
