import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Bot, User as UserIcon, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/utils/api";

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

const SUGGESTED_PROMPTS = [
  "How can I improve my resume?",
  "What skills are needed for MERN developers?",
  "Help me prepare for React interviews",
];

const getGreeting = (name: string) => {
  const hour = new Date().getHours();
  let timeGreeting = "Good evening";
  if (hour < 12) timeGreeting = "Good morning";
  else if (hour < 18) timeGreeting = "Good afternoon";
  return `${timeGreeting}, ${name} 👋 Welcome back to Lumora.`;
};

const getTimestamp = () => {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const Chatbot = () => {
  const { user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user && isOpen) {
      const savedChats = localStorage.getItem(`lumora_chat_${user._id}`);
      if (savedChats) {
        setMessages(JSON.parse(savedChats));
      } else {
        const welcomeMessage: Message = {
          role: "assistant",
          content: getGreeting(user.name),
          timestamp: getTimestamp()
        };
        setMessages([welcomeMessage]);
      }
    }
  }, [user, isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (user && messages.length > 0) {
      localStorage.setItem(`lumora_chat_${user._id}`, JSON.stringify(messages.slice(-20)));
    }
  }, [messages, user]);

  const chatMutation = useMutation({
    mutationFn: async (chatHistory: Message[]) => {
      // Don't send timestamps to backend to save tokens
      const apiMessages = chatHistory.map(m => ({ role: m.role, content: m.content }));
      const { data } = await api.post("/chat", { messages: apiMessages });
      return data.reply;
    },
    onSuccess: (reply) => {
      setMessages((prev) => [...prev, { role: "assistant", content: reply, timestamp: getTimestamp() }]);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I am having trouble connecting to the server. Please try again later.", timestamp: getTimestamp() }
      ]);
    }
  });

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const newMessages: Message[] = [...messages, { role: "user", content: text, timestamp: getTimestamp() }];
    setMessages(newMessages);
    setInput("");
    chatMutation.mutate(newMessages);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  if (!user) return null;

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              onClick={() => setIsOpen(true)}
              size="icon"
              className="h-16 w-16 rounded-full shadow-2xl hover:shadow-primary/25 transition-all bg-primary hover:bg-primary/90 text-primary-foreground group"
            >
              <MessageSquare className="h-7 w-7 group-hover:scale-110 transition-transform" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 w-[calc(100vw-48px)] sm:w-[400px] h-[650px] max-h-[85vh] bg-background border border-border/50 rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-primary/5 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-inner">
                  <Bot className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight">Lumora AI</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Career Assistant
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-muted" onClick={() => setIsOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Messages Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
            >
              {messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx} 
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                    {msg.role === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} max-w-[75%]`}>
                    <div 
                      className={`rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                        msg.role === "user" 
                          ? "bg-primary text-primary-foreground rounded-tr-sm" 
                          : "bg-secondary text-secondary-foreground rounded-tl-sm prose prose-sm dark:prose-invert"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <ReactMarkdown children={msg.content} />
                      ) : (
                        msg.content
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-1 px-1 font-medium">
                      {msg.timestamp}
                    </span>
                  </div>
                </motion.div>
              ))}

              {chatMutation.isPending && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 flex-row">
                  <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-secondary shadow-sm">
                    <Bot className="h-4 w-4 text-secondary-foreground" />
                  </div>
                  <div className="rounded-2xl px-4 py-3.5 bg-secondary shadow-sm rounded-tl-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce"></span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Suggested Prompts */}
            {messages.length === 1 && !chatMutation.isPending && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="px-4 pb-3">
                <ScrollArea className="w-full whitespace-nowrap">
                  <div className="flex w-max space-x-2 pb-2">
                    {SUGGESTED_PROMPTS.map((prompt, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        size="sm"
                        className="text-xs rounded-full bg-background hover:bg-muted font-medium"
                        onClick={() => handleSend(prompt)}
                      >
                        {prompt}
                      </Button>
                    ))}
                  </div>
                  <div className="h-2" />
                </ScrollArea>
              </motion.div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t bg-card/50 backdrop-blur-sm">
              <div className="flex gap-2 relative">
                <Input
                  placeholder="Ask me anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="rounded-full bg-background border-border/50 pr-12 shadow-sm focus-visible:ring-primary/20"
                  disabled={chatMutation.isPending}
                />
                <Button 
                  onClick={() => handleSend(input)} 
                  size="icon" 
                  className="absolute right-1 top-1 bottom-1 h-8 w-8 rounded-full shrink-0 transition-transform hover:scale-105"
                  disabled={!input.trim() || chatMutation.isPending}
                >
                  {chatMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 ml-0.5" />}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
