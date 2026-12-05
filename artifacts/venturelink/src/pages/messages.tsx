import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useListMessages, getListMessagesQueryKey, useCreateMessage, useGetUser, getGetUserQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, ArrowLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

const CURRENT_USER_ID = 1; // Demo

export default function Messages() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1]);
  const peerIdStr = params.get("user");
  const peerId = peerIdStr ? Number(peerIdStr) : null;

  const [content, setContent] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: peer, isLoading: peerLoading } = useGetUser(peerId!, {
    query: { enabled: !!peerId, queryKey: getGetUserQueryKey(peerId!) }
  });

  const { data: messages, isLoading: messagesLoading } = useListMessages(
    { senderId: CURRENT_USER_ID, receiverId: peerId! },
    { query: { enabled: !!peerId, queryKey: getListMessagesQueryKey({ senderId: CURRENT_USER_ID, receiverId: peerId! }), refetchInterval: 5000 } }
  );

  const createMsg = useCreateMessage({
    mutation: {
      onSuccess: () => {
        setContent("");
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey({ senderId: CURRENT_USER_ID, receiverId: peerId! }) });
      }
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !peerId) return;
    createMsg.mutate({ data: { senderId: CURRENT_USER_ID, receiverId: peerId, content: content.trim() } });
  };

  if (!peerId) {
    return <div className="container py-24 text-center">Select a connection to message.</div>;
  }

  return (
    <div className="container py-8 max-w-4xl mx-auto h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center gap-4 border-b pb-4 mb-4">
        <Button variant="ghost" size="icon" asChild>
          <a href="/connections"><ArrowLeft className="h-5 w-5" /></a>
        </Button>
        {peerLoading ? (
          <Skeleton className="h-8 w-48" />
        ) : (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold text-secondary-foreground">
              {peer?.name?.charAt(0)}
            </div>
            <div>
              <h2 className="font-semibold text-lg leading-none">{peer?.name}</h2>
              <p className="text-xs text-muted-foreground mt-1 capitalize">{peer?.role}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-4 space-y-4" ref={scrollRef}>
        {messagesLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
              <Skeleton className="h-12 w-64 rounded-xl" />
            </div>
          ))
        ) : messages?.length ? (
          messages.map(msg => {
            const isMe = msg.senderId === CURRENT_USER_ID;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                  isMe ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 px-1">
                  {format(new Date(msg.createdAt), "p")}
                </span>
              </div>
            );
          })
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
            No messages yet. Send a message to start the conversation.
          </div>
        )}
      </div>

      <div className="pt-4 mt-auto border-t bg-background">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
            disabled={createMsg.isPending}
          />
          <Button type="submit" disabled={!content.trim() || createMsg.isPending}>
            <Send className="h-4 w-4 mr-2" /> Send
          </Button>
        </form>
      </div>
    </div>
  );
}
