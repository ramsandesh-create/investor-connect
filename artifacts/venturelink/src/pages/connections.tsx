import { useListConnections, getListConnectionsQueryKey, useUpdateConnection } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Check, X, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

// Hardcode user ID for demo purposes. In real app, comes from auth.
const CURRENT_USER_ID = 1; 

export default function Connections() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: connections, isLoading } = useListConnections(
    { userId: CURRENT_USER_ID },
    { query: { queryKey: getListConnectionsQueryKey({ userId: CURRENT_USER_ID }) } }
  );

  const updateStatus = useUpdateConnection({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListConnectionsQueryKey({ userId: CURRENT_USER_ID }) });
        toast({ title: "Connection updated" });
      }
    }
  });

  const pending = connections?.filter(c => c.status === 'pending' && c.receiverId === CURRENT_USER_ID) || [];
  const active = connections?.filter(c => c.status === 'accepted') || [];

  return (
    <div className="container py-12 max-w-4xl mx-auto">
      <h1 className="text-4xl font-display font-bold tracking-tight mb-8">Connections</h1>

      <div className="space-y-12">
        <section>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            Pending Requests 
            {pending.length > 0 && <Badge variant="secondary">{pending.length}</Badge>}
          </h2>
          
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : pending.length > 0 ? (
            <div className="space-y-4">
              {pending.map(req => (
                <div key={req.id} className="bg-card border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                      {req.requesterName?.charAt(0)}
                    </div>
                    <div>
                      <Link href={`/profile/${req.requesterId}`} className="font-semibold hover:text-primary transition-colors">
                        {req.requesterName}
                      </Link>
                      <p className="text-sm text-muted-foreground">{req.message || "Wants to connect with you."}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => updateStatus.mutate({ id: req.id, data: { status: 'rejected' }})}
                    >
                      <X className="h-4 w-4 mr-1" /> Reject
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => updateStatus.mutate({ id: req.id, data: { status: 'accepted' }})}
                    >
                      <Check className="h-4 w-4 mr-1" /> Accept
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-muted/50 rounded-xl border border-dashed text-muted-foreground text-sm">
              No pending connection requests.
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">My Network</h2>
          
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : active.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {active.map(conn => {
                const isRequester = conn.requesterId === CURRENT_USER_ID;
                const peerId = isRequester ? conn.receiverId : conn.requesterId;
                const peerName = isRequester ? conn.receiverName : conn.requesterName;
                
                return (
                  <div key={conn.id} className="bg-card border rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold text-secondary-foreground">
                        {peerName?.charAt(0)}
                      </div>
                      <Link href={`/profile/${peerId}`} className="font-medium hover:text-primary transition-colors">
                        {peerName}
                      </Link>
                    </div>
                    <Link href={`/messages?user=${peerId}`}>
                      <Button variant="ghost" size="icon">
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/50 rounded-xl border border-dashed text-muted-foreground">
              You haven't made any connections yet. <Link href="/investors" className="text-primary underline">Explore the network</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
