import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/utils/api";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Clock } from "lucide-react";
import MessagePanel from "@/components/MessagePanel";

const fetchInbox = async () => {
  const { data } = await api.get('/messages/inbox');
  return data?.data || [];
};

const Inbox = () => {
  const { user } = useAuthStore();
  const [activeChat, setActiveChat] = useState<{id: string, name: string} | null>(null);

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['inbox'],
    queryFn: fetchInbox,
    enabled: !!user,
    refetchInterval: 10000, // Poll every 10 seconds for new messages
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">Please sign in to view your messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 flex-1 flex flex-col md:flex-row gap-6 max-h-[calc(100vh-80px)]">
        {/* Conversations List */}
        <div className="w-full md:w-1/3 flex flex-col bg-card border rounded-lg overflow-hidden">
          <div className="p-4 border-b bg-muted/30">
            <h1 className="text-xl font-bold flex items-center">
              <MessageSquare className="mr-2 h-5 w-5" /> Messages
            </h1>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />)}
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No messages yet.</p>
                <p className="text-sm mt-1">When you contact someone or they contact you, it will appear here.</p>
              </div>
            ) : (
              <div className="divide-y">
                {conversations.map((conv: any) => {
                  const isActive = activeChat?.id === conv.contact._id;
                  const contactName = conv.contact.name || conv.contact.companyName || 'User';
                  
                  return (
                    <button
                      key={conv._id}
                      onClick={() => setActiveChat({ id: conv.contact._id, name: contactName })}
                      className={`w-full text-left p-4 hover:bg-accent transition-colors flex items-start gap-3 ${isActive ? 'bg-accent/50' : ''}`}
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
                          {conv.latestMessage.senderId === user._id ? 'You: ' : ''}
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
          </div>
        </div>

        {/* Chat Area */}
        <div className="w-full md:w-2/3 flex flex-col bg-card border rounded-lg overflow-hidden relative min-h-[500px]">
          {activeChat ? (
            <MessagePanel 
              recipientId={activeChat.id} 
              recipientName={activeChat.name}
              onClose={() => setActiveChat(null)}
              standalone={true}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
              <MessageSquare className="h-16 w-16 mb-4 opacity-10" />
              <h3 className="text-lg font-medium text-foreground mb-1">Your Messages</h3>
              <p className="text-sm">Select a conversation from the sidebar to start chatting.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Inbox;
