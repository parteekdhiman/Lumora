import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "@/utils/api";
import { useAuthStore } from "@/store/useAuthStore";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";

const fetchInbox = async () => {
  const { data } = await api.get('/messages/inbox');
  return data?.data || [];
};

export const RecentMessagesWidget = ({ onMessageClick }: { onMessageClick: (id: string, name: string) => void }) => {
  const { user } = useAuthStore();
  
  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['inbox', 'recent'],
    queryFn: fetchInbox,
    enabled: !!user,
    refetchInterval: 10000,
  });

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold tracking-tight">Recent Messages</h2>
        <Link to="/inbox">
          <Button variant="outline" size="sm" className="rounded-full">View All</Button>
        </Link>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />)}
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground my-auto flex flex-col items-center">
            <MessageSquare className="h-10 w-10 mb-3 opacity-20" />
            <p>No messages yet.</p>
          </div>
        ) : (
          <div className="divide-y overflow-y-auto max-h-[400px]">
            {conversations.slice(0, 5).map((conv: any) => {
              const contactName = conv.contact.name || conv.contact.companyName || 'User';
              
              return (
                <button
                  key={conv._id}
                  onClick={() => onMessageClick(conv.contact._id, contactName)}
                  className="w-full text-left p-4 hover:bg-accent transition-colors flex items-start gap-3"
                >
                  <Avatar className="h-10 w-10 border">
                    <AvatarFallback>{contactName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-semibold text-sm truncate pr-2">
                        {contactName}
                      </h3>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap mt-0.5">
                        {new Date(conv.latestMessage.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                      {conv.latestMessage.senderId === user?._id ? 'You: ' : ''}
                      {conv.latestMessage.content}
                    </p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <Badge variant="default" className="h-5 min-w-5 flex items-center justify-center rounded-full px-1 text-[10px]">
                      {conv.unreadCount}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
