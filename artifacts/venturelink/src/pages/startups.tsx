import { useState } from "wouter"; // Actually, we'll use react's useState
import { useState as useReactState } from "react";
import { useListStartups, getListStartupsQueryKey, ListStartupsStage } from "@workspace/api-client-react";
import { StartupCard } from "@/components/startup-card";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function Startups() {
  const [search, setSearch] = useReactState("");
  const [sector, setSector] = useReactState<string>("");
  const [stage, setStage] = useReactState<ListStartupsStage | "">("");

  const { data: startups, isLoading } = useListStartups(
    { 
      sector: sector || undefined,
      stage: stage || undefined
    }, 
    { query: { queryKey: getListStartupsQueryKey({ sector: sector || undefined, stage: stage || undefined }) } }
  );

  const filteredStartups = startups?.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.tagline.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container py-12 max-w-6xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold tracking-tight mb-4">Startups</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">Discover high-potential ventures actively seeking capital and partnership.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search startups..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <Select value={sector} onValueChange={setSector}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Sectors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Sectors</SelectItem>
              <SelectItem value="fintech">Fintech</SelectItem>
              <SelectItem value="healthtech">Healthtech</SelectItem>
              <SelectItem value="saas">SaaS</SelectItem>
              <SelectItem value="cleantech">Cleantech</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={stage} onValueChange={(v) => setStage(v as any)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Stages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Stages</SelectItem>
              <SelectItem value="idea">Idea</SelectItem>
              <SelectItem value="pre_seed">Pre-seed</SelectItem>
              <SelectItem value="seed">Seed</SelectItem>
              <SelectItem value="series_a">Series A</SelectItem>
              <SelectItem value="series_b">Series B</SelectItem>
              <SelectItem value="growth">Growth</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[300px] rounded-xl border bg-card/50 animate-pulse" />
          ))
        ) : filteredStartups?.length ? (
          filteredStartups.map(startup => (
            <StartupCard key={startup.id} startup={startup} />
          ))
        ) : (
          <div className="col-span-full py-24 text-center border border-dashed rounded-xl">
            <h3 className="text-lg font-semibold mb-2">No startups found</h3>
            <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
          </div>
        )}
      </div>
    </div>
  );
}
