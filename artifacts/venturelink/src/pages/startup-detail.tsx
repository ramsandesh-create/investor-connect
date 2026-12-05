import { useParams } from "wouter";
import { useGetStartup, getGetStartupQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Globe, Users, Target, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function StartupDetail() {
  const { id } = useParams();
  const { data: startup, isLoading } = useGetStartup(Number(id), {
    query: { enabled: !!id, queryKey: getGetStartupQueryKey(Number(id)) }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-12">
        <Skeleton className="h-8 w-24 mb-8" />
        <Skeleton className="h-24 w-full mb-8" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!startup) {
    return <div className="container py-24 text-center">Startup not found</div>;
  }

  const progress = startup.fundingGoal 
    ? Math.min(100, Math.round(((startup.fundingRaised || 0) / startup.fundingGoal) * 100))
    : 0;

  return (
    <div className="container max-w-5xl mx-auto py-12 pb-24">
      <Link href="/startups" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Startups
      </Link>

      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        {startup.logoUrl ? (
          <img src={startup.logoUrl} alt={startup.name} className="h-24 w-24 md:h-32 md:w-32 rounded-xl object-cover border bg-card" />
        ) : (
          <div className="h-24 w-24 md:h-32 md:w-32 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-display font-bold text-4xl border border-primary/20 shadow-sm flex-none">
            {startup.name.charAt(0)}
          </div>
        )}
        
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="secondary" className="font-mono text-xs uppercase tracking-wider">{startup.sector}</Badge>
            <Badge variant="outline" className="font-mono text-xs uppercase tracking-wider">{startup.stage.replace("_", " ")}</Badge>
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4">{startup.name}</h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">{startup.tagline}</p>
        </div>

        <div className="flex flex-col gap-3 w-full md:w-auto">
          <Button size="lg" className="w-full md:w-48 bg-primary">Express Interest</Button>
          {startup.websiteUrl && (
            <Button variant="outline" size="lg" className="w-full md:w-48" asChild>
              <a href={startup.websiteUrl} target="_blank" rel="noopener noreferrer">
                <Globe className="mr-2 h-4 w-4" /> Website
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-12">
        <div className="md:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-display font-bold mb-6">About</h2>
            <div className="prose dark:prose-invert max-w-none text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {startup.description || "No detailed description provided."}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-lg mb-6">Funding Details</h3>
            {startup.fundingGoal ? (
              <div className="space-y-4">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Raised</span>
                  <span className="text-3xl font-display font-bold text-foreground">
                    {formatCurrency(startup.fundingRaised || 0)}
                  </span>
                </div>
                <div className="h-3 w-full bg-secondary/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${progress}%` }} 
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{progress}% of goal</span>
                  <span className="font-medium">Goal: {formatCurrency(startup.fundingGoal)}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">Funding details not disclosed.</p>
            )}
          </div>

          <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
            <h3 className="font-display font-bold text-lg">Key Info</h3>
            
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Team Size</p>
                <p className="font-medium">{startup.teamSize ? `${startup.teamSize} people` : "Not specified"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Founder</p>
                <Link href={`/profile/${startup.founderId}`} className="font-medium hover:text-primary transition-colors">
                  {startup.founderName || "View Profile"}
                </Link>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Interests</p>
                <p className="font-medium">{startup.interestCount || 0} investors</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
