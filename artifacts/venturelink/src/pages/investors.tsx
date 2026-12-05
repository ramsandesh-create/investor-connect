import { useState } from "react";
import { useListUsers, getListUsersQueryKey } from "@workspace/api-client-react";
import { UserCard } from "@/components/user-card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function Investors() {
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState<string>("");

  const { data: investors, isLoading } = useListUsers(
    { role: 'investor', sector: sector || undefined },
    { query: { queryKey: getListUsersQueryKey({ role: 'investor', sector: sector || undefined }) } }
  );

  const filteredInvestors = investors?.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    (u.bio && u.bio.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container py-12 max-w-6xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold tracking-tight mb-4">Investors</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">Connect with leading venture capitalists and angel investors backing the next big things.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search investors..." 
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
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[200px] rounded-xl border bg-card/50 animate-pulse" />
          ))
        ) : filteredInvestors?.length ? (
          filteredInvestors.map(user => (
            <UserCard key={user.id} user={user} />
          ))
        ) : (
          <div className="col-span-full py-24 text-center border border-dashed rounded-xl">
            <h3 className="text-lg font-semibold mb-2">No investors found</h3>
            <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
          </div>
        )}
      </div>
    </div>
  );
}
