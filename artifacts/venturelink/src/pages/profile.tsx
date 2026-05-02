import { useParams } from "wouter";
import { useGetUser, getGetUserQueryKey, useListStartups, getListStartupsQueryKey, useListInterests, getListInterestsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Globe, Linkedin, Mail, Calendar } from "lucide-react";
import { StartupCard } from "@/components/startup-card";
import { format } from "date-fns";

export default function Profile() {
  const { id } = useParams();
  const userId = Number(id);

  const { data: user, isLoading: userLoading } = useGetUser(userId, {
    query: { enabled: !!userId, queryKey: getGetUserQueryKey(userId) }
  });

  const { data: startups, isLoading: startupsLoading } = useListStartups(
    { }, // ideally filter by founderId, assuming API handles if not we map
    { query: { enabled: user?.role === 'entrepreneur', queryKey: getListStartupsQueryKey({}) } }
  );

  const { data: interests, isLoading: interestsLoading } = useListInterests(
    { investorId: userId },
    { query: { enabled: user?.role === 'investor', queryKey: getListInterestsQueryKey({ investorId: userId }) } }
  );

  const userStartups = startups?.filter(s => s.founderId === userId) || [];

  if (userLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-12">
        <Skeleton className="h-48 w-full rounded-2xl mb-8" />
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!user) {
    return <div className="container py-24 text-center">User not found</div>;
  }

  return (
    <div className="container max-w-5xl mx-auto py-12 pb-24">
      {/* Profile Header */}
      <div className="bg-card border rounded-2xl p-8 mb-12 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 bg-primary/5 rounded-bl-[100px] -mr-4 -mt-4 z-0"></div>
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-32 w-32 rounded-full object-cover border-4 border-background shadow-md" />
          ) : (
            <div className="h-32 w-32 rounded-full bg-primary/10 text-primary flex items-center justify-center font-display font-bold text-5xl border-4 border-background shadow-md flex-none">
              {user.name.charAt(0)}
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-display font-bold tracking-tight">{user.name}</h1>
              <Badge variant={user.role === 'investor' ? 'default' : 'secondary'} className="uppercase tracking-wider text-xs">
                {user.role}
              </Badge>
            </div>
            
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
              {user.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {user.location}</span>}
              {user.sector && <span className="flex items-center gap-1"><Badge variant="outline">{user.sector}</Badge></span>}
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> Joined {format(new Date(user.createdAt), "MMM yyyy")}</span>
            </div>

            <p className="text-foreground/90 max-w-3xl leading-relaxed whitespace-pre-wrap">
              {user.bio || "No bio provided."}
            </p>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-auto">
            <Button className="w-full md:w-40">Connect</Button>
            <div className="flex gap-2 justify-center">
              {user.linkedinUrl && (
                <Button variant="outline" size="icon" asChild>
                  <a href={user.linkedinUrl} target="_blank" rel="noopener noreferrer"><Linkedin className="h-4 w-4" /></a>
                </Button>
              )}
              {user.websiteUrl && (
                <Button variant="outline" size="icon" asChild>
                  <a href={user.websiteUrl} target="_blank" rel="noopener noreferrer"><Globe className="h-4 w-4" /></a>
                </Button>
              )}
              {user.email && (
                <Button variant="outline" size="icon" asChild>
                  <a href={`mailto:${user.email}`}><Mail className="h-4 w-4" /></a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-12">
        <div className="md:col-span-2">
          {user.role === 'entrepreneur' && (
            <section>
              <h2 className="text-2xl font-display font-bold mb-6">Ventures</h2>
              {startupsLoading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : userStartups.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {userStartups.map(startup => (
                    <StartupCard key={startup.id} startup={startup} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-card border border-dashed rounded-xl">
                  <p className="text-muted-foreground">No ventures listed yet.</p>
                </div>
              )}
            </section>
          )}

          {user.role === 'investor' && (
            <section>
              <h2 className="text-2xl font-display font-bold mb-6">Investment Interests</h2>
              {interestsLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : interests?.length ? (
                <div className="space-y-4">
                  {interests.map(interest => (
                    <div key={interest.id} className="bg-card border rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold text-lg">{interest.startupName}</h4>
                        {interest.note && <p className="text-sm text-muted-foreground mt-1">{interest.note}</p>}
                      </div>
                      <Badge variant="secondary">Interested</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-card border border-dashed rounded-xl">
                  <p className="text-muted-foreground">No public interests listed.</p>
                </div>
              )}
            </section>
          )}
        </div>

        <div>
          {user.role === 'investor' && (user.investmentRange || user.portfolioSize) && (
            <div className="bg-card border rounded-xl p-6 shadow-sm mb-8">
              <h3 className="font-display font-bold text-lg mb-6">Investor Profile</h3>
              <div className="space-y-4">
                {user.investmentRange && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Investment Range</p>
                    <p className="font-medium text-lg">{user.investmentRange}</p>
                  </div>
                )}
                {user.portfolioSize && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Portfolio Size</p>
                    <p className="font-medium text-lg">{user.portfolioSize} companies</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
