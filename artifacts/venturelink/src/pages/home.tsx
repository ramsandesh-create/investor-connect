import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetDashboardStats, useGetFeaturedStartups, useGetRecentActivity, getGetDashboardStatsQueryKey, getGetFeaturedStartupsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { StartupCard } from "@/components/startup-card";
import { ActivityItem } from "@workspace/api-client-react/src/generated/api.schemas";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight, TrendingUp, Users, Activity, Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (!items?.length) return <div className="text-sm text-muted-foreground py-4">No recent activity.</div>;

  return (
    <div className="space-y-6">
      {items.map((item) => (
        <div key={item.id} className="flex gap-4 relative">
          <div className="absolute top-8 left-4 bottom-0 w-px bg-border -ml-px" />
          <div className="z-10 flex-none bg-background p-1">
            {item.actorAvatarUrl ? (
              <img src={item.actorAvatarUrl} alt="" className="h-8 w-8 rounded-full border bg-background" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary/10 border text-primary flex items-center justify-center font-bold text-xs">
                {item.actorName?.charAt(0) || "A"}
              </div>
            )}
          </div>
          <div className="flex-1 pb-4">
            <p className="text-sm">
              <span className="font-semibold text-foreground">{item.actorName}</span>{" "}
              <span className="text-muted-foreground">{item.description}</span>{" "}
              {item.targetName && <span className="font-medium text-foreground">{item.targetName}</span>}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: featuredStartups, isLoading: startupsLoading } = useGetFeaturedStartups({ limit: 3 }, { query: { queryKey: getGetFeaturedStartupsQueryKey({ limit: 3 }) } });
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity({ limit: 5 }, { query: { queryKey: getGetRecentActivityQueryKey({ limit: 5 }) } });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(amount);
  };

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-secondary text-secondary-foreground overflow-hidden py-24 md:py-32 lg:py-40">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/80 to-transparent" />
        
        <div className="container relative z-10 max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight mb-6">
            Where bold ideas meet <span className="text-accent">smart capital.</span>
          </h1>
          <p className="text-lg md:text-xl text-secondary-foreground/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            VentureLink is the premier network connecting visionary entrepreneurs with the investors who back them. Precision matchmaking for the next generation of startups.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/onboarding" className="w-full sm:w-auto">
              <Button size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 text-base h-12 px-8">
                Join the Network
              </Button>
            </Link>
            <Link href="/startups" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full text-base h-12 px-8 border-secondary-foreground/20 hover:bg-secondary-foreground/10">
                Explore Startups
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container max-w-5xl mx-auto -mt-24 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {[
            { label: "Active Startups", value: stats?.totalStartups || 0, icon: Briefcase, prefix: "" },
            { label: "Total Investors", value: stats?.totalInvestors || 0, icon: Users, prefix: "" },
            { label: "Capital Raised", value: stats?.totalFundingRaised || 0, icon: TrendingUp, prefix: "$" },
            { label: "Connections Made", value: stats?.totalConnections || 0, icon: Activity, prefix: "" },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border shadow-lg rounded-xl p-6 flex flex-col items-center text-center">
              <div className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <stat.icon className="h-5 w-5" />
              </div>
              {statsLoading ? (
                <Skeleton className="h-8 w-20 mb-2" />
              ) : (
                <div className="text-3xl font-display font-bold text-foreground mb-1">
                  {stat.prefix}{stat.prefix === "$" ? formatCurrency(stat.value) : stat.value}
                </div>
              )}
              <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="container grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-12">
          <section>
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-3xl font-display font-bold tracking-tight mb-2">Featured Startups</h2>
                <p className="text-muted-foreground text-lg">High-potential ventures seeking capital right now.</p>
              </div>
              <Link href="/startups" className="hidden sm:flex items-center text-sm font-semibold text-primary hover:text-primary/80 transition-colors group">
                View all <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-6">
              {startupsLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-64 rounded-xl border bg-card/50 animate-pulse" />
                ))
              ) : featuredStartups?.length ? (
                featuredStartups.map(startup => (
                  <StartupCard key={startup.id} startup={startup} />
                ))
              ) : (
                <div className="col-span-full py-12 text-center border border-dashed rounded-xl">
                  <p className="text-muted-foreground">No featured startups at the moment.</p>
                </div>
              )}
            </div>
            <div className="mt-6 sm:hidden">
              <Link href="/startups">
                <Button variant="outline" className="w-full">View all startups</Button>
              </Link>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-semibold text-lg mb-6 flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Network Activity
            </h3>
            {activityLoading ? (
              <div className="space-y-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-8 w-8 rounded-full flex-none" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ActivityFeed items={activity || []} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
