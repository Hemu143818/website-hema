import { useState, useEffect, useRef } from "react";
import { useListConversations, useGetConversationMessages, useSendMessage, getGetConversationMessagesQueryKey, getListConversationsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { MessageSquare, Send, Sparkles, Store, User as UserIcon, Loader2, ArrowLeft, Clock, Check, CheckCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";

export default function MessagesPage() {
  const [location] = useLocation();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check URL query parameter for active conversation (e.g. /messages?conversation=12)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const convId = params.get("conversation");
    if (convId) {
      setActiveConversationId(Number(convId));
    }
  }, [location]);

  const { data: conversations, isLoading: isConversationsLoading } = useListConversations({
    query: {
      queryKey: getListConversationsQueryKey(),
      enabled: isAuthenticated,
      refetchInterval: 5000, // Poll every 5s for new chats
    }
  });

  // Automatically select first conversation if none selected
  useEffect(() => {
    if (!activeConversationId && conversations && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  const { data: messages, isLoading: isMessagesLoading } = useGetConversationMessages(
    activeConversationId || 0,
    {
      query: {
        queryKey: getGetConversationMessagesQueryKey(activeConversationId || 0),
        enabled: !!activeConversationId && isAuthenticated,
        refetchInterval: 3000, // Poll every 3s for active thread
      }
    }
  );

  const sendMessage = useSendMessage({
    mutation: {
      onSuccess: () => {
        setMessageText("");
        queryClient.invalidateQueries({ queryKey: getGetConversationMessagesQueryKey(activeConversationId || 0) });
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
      }
    }
  });

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-20 text-center max-w-lg">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">Sign In to View Messages</h1>
        <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
          Log in to chat directly with our showroom jewellery experts and sellers regarding designs, weights, and collections.
        </p>
        <Link href="/login" className="bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold px-8 py-3.5 inline-block">
          Sign In / Register
        </Link>
      </div>
    );
  }

  const activeConv = conversations?.find((c: any) => c.id === activeConversationId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConversationId) return;

    sendMessage.mutate({
      id: activeConversationId,
      data: { message: messageText.trim() }
    });
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 max-w-6xl">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Direct Showroom Inquiries
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Messages & Consultations
          </h1>
        </div>

        <Link href="/gold" className="text-xs text-muted-foreground hover:text-primary transition-colors">
          Browse Showroom Catalog →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-0 border border-border bg-card rounded-xs overflow-hidden min-h-[600px] shadow-xs">
        {/* Left Sidebar: Conversations List */}
        <div className={`md:col-span-4 border-r border-border flex flex-col bg-background/50 ${activeConversationId ? "hidden md:flex" : "flex"}`}>
          <div className="p-4 border-b border-border bg-card">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Conversations ({conversations?.length || 0})
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border/50">
            {isConversationsLoading ? (
              <div className="p-6 text-center text-xs text-muted-foreground">Loading conversations...</div>
            ) : conversations && conversations.length > 0 ? (
              conversations.map((conv: any) => {
                const isSelected = conv.id === activeConversationId;
                const otherPartyName = user?.role === "seller" ? conv.buyerName : conv.sellerName;

                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConversationId(conv.id)}
                    className={`w-full text-left p-4 transition-colors flex items-start gap-3.5 ${
                      isSelected ? "bg-primary/10 border-l-2 border-primary" : "hover:bg-accent/40"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 text-foreground flex items-center justify-center shrink-0 font-serif font-bold text-sm">
                      {otherPartyName?.charAt(0) || "U"}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <span className="font-semibold text-xs text-foreground truncate max-w-[140px]">
                          {otherPartyName}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      {conv.productName && (
                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 truncate block mb-1">
                          Ref: {conv.productName}
                        </span>
                      )}

                      <p className="text-xs text-muted-foreground truncate leading-snug">
                        {conv.lastMessage || "Started conversation..."}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-10 text-center text-xs text-muted-foreground">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40 text-primary" />
                <p>No active conversations.</p>
                <p className="mt-1 text-[11px]">Click "Chat with Seller" on any jewellery item to start a consultation.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Active Chat Thread */}
        <div className={`md:col-span-8 flex flex-col bg-card ${!activeConversationId ? "hidden md:flex" : "flex"}`}>
          {activeConv ? (
            <>
              {/* Thread Header */}
              <div className="p-4 border-b border-border bg-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setActiveConversationId(null)}
                    className="md:hidden p-1 mr-1 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-serif font-bold text-xs">
                    {(user?.role === "seller" ? activeConv.buyerName : activeConv.sellerName)?.charAt(0) || "S"}
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-sm text-foreground">
                      {user?.role === "seller" ? activeConv.buyerName : activeConv.sellerName}
                    </h3>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {user?.role === "seller" ? "Registered Buyer" : "Bhaskar Showroom Counter"}
                    </span>
                  </div>
                </div>

                {activeConv.productId && (
                  <Link 
                    href={`/product/${activeConv.productId}`}
                    className="flex items-center gap-2 bg-neutral-100 dark:bg-neutral-900 border border-border px-3 py-1.5 rounded-xs text-xs hover:border-primary transition-colors max-w-[220px]"
                  >
                    {activeConv.productImage && (
                      <img src={activeConv.productImage} alt="" className="w-6 h-6 object-contain" />
                    )}
                    <span className="truncate text-[11px] font-medium text-foreground">{activeConv.productName}</span>
                  </Link>
                )}
              </div>

              {/* Messages Stream */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 min-h-[400px] max-h-[500px] bg-neutral-50/50 dark:bg-neutral-950/30">
                {isMessagesLoading ? (
                  <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                    <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary" /> Loading messages...
                  </div>
                ) : messages && messages.length > 0 ? (
                  messages.map((m: any) => {
                    const isOwnMessage = m.senderId === user?.id;

                    return (
                      <div 
                        key={m.id}
                        className={`flex flex-col ${isOwnMessage ? "items-end" : "items-start"}`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 px-1">
                          <span className="text-[10px] font-semibold text-muted-foreground">
                            {isOwnMessage ? "You" : m.senderName}
                          </span>
                          <span className="text-[9px] text-muted-foreground/80 font-mono">
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>

                        <div 
                          className={`max-w-[75%] p-3.5 rounded-xs text-xs leading-relaxed shadow-xs ${
                            isOwnMessage
                              ? "bg-neutral-900 text-white dark:bg-primary dark:text-primary-foreground"
                              : "bg-card border border-border text-foreground"
                          }`}
                        >
                          {m.message}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-20 text-xs text-muted-foreground">
                    No messages yet in this conversation. Send your first inquiry below!
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Form */}
              <form onSubmit={handleSend} className="p-3.5 border-t border-border bg-card flex gap-2">
                <Input 
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type your message regarding weights, purity, showroom timings..."
                  className="text-xs h-10"
                />
                <button
                  type="submit"
                  disabled={sendMessage.isPending || !messageText.trim()}
                  className="bg-primary text-primary-foreground px-5 h-10 rounded-xs font-semibold text-xs uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                >
                  {sendMessage.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <MessageSquare className="w-12 h-12 text-primary opacity-30 mb-3" />
              <h3 className="font-serif font-bold text-lg text-foreground mb-1">Select a Conversation</h3>
              <p className="text-xs max-w-sm">
                Choose an inquiry thread from the list on the left or click "Chat with Seller" on any jewellery item.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
