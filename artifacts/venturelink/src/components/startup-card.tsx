import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Startup } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatDistanceToNow } from "date-fns";

export function StartupCard({ startup }: { startup: Startup }) {
  const progress = startup.fundingGoal 
    ? Math.min(100, Math.round(((startup.fundingRaised || 0) / startup.fundingGoal) * 100))
    : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <Card className="flex flex-col h-full hover-elevate transition-all duration-300 border-border group">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-3">
            {startup.logoUrl ? (
              <img src={startup.logoUrl} alt={startup.name} className="h-10 w-10 rounded-md object-cover border" />
            ) : (
              <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                {startup.name.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-lg leading-none tracking-tight group-hover:text-primary transition-colors">
                <Link href={`/startups/${startup.id}`}>{startup.name}</Link>
              </h3>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{startup.tagline}</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary" className="font-mono text-xs uppercase tracking-wider">{startup.sector}</Badge>
          <Badge variant="outline" className="font-mono text-xs uppercase tracking-wider">{startup.stage.replace("_", " ")}</Badge>
        </div>
        <p className="text-sm text-foreground/80 line-clamp-3 mb-6">
          {startup.description || "No description provided."}
        </p>
        
        {startup.fundingGoal ? (
          <div className="space-y-2 mt-auto">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Raised: {formatCurrency(startup.fundingRaised || 0)}</span>
              <span className="text-foreground">{formatCurrency(startup.fundingGoal)}</span>
            </div>
            <div className="h-2 w-full bg-secondary/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-500 ease-in-out" 
                style={{ width: `${progress}%` }} 
              />
            </div>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="pt-0 border-t mt-auto px-6 py-4 flex justify-between items-center text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          {startup.founderAvatarUrl ? (
            <img src={startup.founderAvatarUrl} alt="" className="h-5 w-5 rounded-full" />
          ) : (
            <div className="h-5 w-5 rounded-full bg-secondary flex items-center justify-center text-[10px] text-secondary-foreground">
              {startup.founderName?.charAt(0) || "F"}
            </div>
          )}
          <span className="font-medium">{startup.founderName || "Founder"}</span>
        </div>
        <span>{formatDistanceToNow(new Date(startup.createdAt), { addSuffix: true })}</span>
      </CardFooter>
    </Card>
  );
}
