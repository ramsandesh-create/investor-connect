import { Link } from "wouter";
import { User } from "@workspace/api-client-react/src/generated/api.schemas";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Briefcase, MapPin } from "lucide-react";

export function UserCard({ user }: { user: User }) {
  return (
    <Card className="flex flex-col h-full hover-elevate transition-all duration-300 border-border group">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-12 w-12 rounded-full object-cover border" />
          ) : (
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl">
              {user.name.charAt(0)}
            </div>
          )}
          <div className="flex-1">
            <h3 className="font-semibold text-lg leading-none tracking-tight group-hover:text-primary transition-colors">
              <Link href={`/profile/${user.id}`}>{user.name}</Link>
            </h3>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              {user.role === 'investor' ? 'Investor' : 'Entrepreneur'}
              {user.location && (
                <>
                  <span className="mx-1">&bull;</span>
                  <MapPin className="h-3 w-3" />
                  {user.location}
                </>
              )}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        {user.sector && (
          <div className="mb-4">
            <Badge variant="secondary" className="font-mono text-xs uppercase tracking-wider">{user.sector}</Badge>
          </div>
        )}
        <p className="text-sm text-foreground/80 line-clamp-3">
          {user.bio || "No bio provided."}
        </p>
      </CardContent>
      <CardFooter className="pt-0 border-t mt-auto px-6 py-4 flex flex-col items-start gap-2 text-xs text-muted-foreground">
        {user.role === 'investor' && (
          <div className="w-full flex justify-between">
            {user.investmentRange && <span>Range: <span className="font-medium text-foreground">{user.investmentRange}</span></span>}
            {user.portfolioSize && <span>Portfolio: <span className="font-medium text-foreground">{user.portfolioSize}</span></span>}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
