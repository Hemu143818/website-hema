import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, Sparkles } from "lucide-react";
import { useGetRates } from "@workspace/api-client-react";

type Message = { role: "user" | "assistant"; content: string };

export function AiChat() {
  const [open, setOpen] = useState(false);
  const { data: rates } = useGetRates();
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: "assistant", 
      content: "Namaste & Welcome to Bhaskar Jewellery! ✨ I'm your digital showroom advisor. You can ask me about today's live 22K/24K gold and silver rates, BIS hallmarking, our Showroom Pre-Order pickup system, or choosing the ideal jewellery for your occasion." 
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const generateAnswer = (userQuery: string): string => {
    const q = userQuery.toLowerCase();
    const g22 = rates ? rates.goldRate22k.toLocaleString("en-IN") : "7,250";
    const g24 = rates ? rates.goldRate24k.toLocaleString("en-IN") : "7,910";
    const s1g = rates ? rates.silverRate1g.toLocaleString("en-IN") : "95";

    if (q.includes("rate") || q.includes("price") || q.includes("gold") || q.includes("silver")) {
      return `Today's live showroom rates at Bhaskar Jewellery are:\n• 22K Gold (916 BIS): ₹${g22}/gram\n• 24K Pure Gold: ₹${g24}/gram\n• 92.5 Sterling Silver: ₹${s1g}/gram\nAll showroom prices follow our transparent formula: (Weight in Grams × Live Rate) + Making Charges.`;
    }
    if (q.includes("pre-order") || q.includes("preorder") || q.includes("pickup") || q.includes("collect") || q.includes("delivery")) {
      return `Our Pre-Order system allows you to reserve pieces online and pick them up at our showroom. We do NOT courier high-value jewellery. When you pre-order, you choose your collection date and receive a unique Pre-Order ID (e.g. BJ-PRE-XXXX). You can inspect the hallmark in person before taking delivery!`;
    }
    if (q.includes("hallmark") || q.includes("purity") || q.includes("certificate") || q.includes("quality")) {
      return `Every piece of gold jewellery at Bhaskar Jewellery is certified with the official 916 BIS Hallmark (22 Karat) or 24K 999 purity stamp. Our silver ornaments are crafted in 92.5% Sterling Silver.`;
    }
    if (q.includes("bridal") || q.includes("wedding") || q.includes("necklace") || q.includes("mala")) {
      return `For weddings and bridal occasions, we highly recommend our 22K Traditional Kasu Mala, Antique Temple Chokers, and Heritage Gold Bangles. You can also chat directly with our showroom sellers on any product page for custom gram weights.`;
    }
    if (q.includes("contact") || q.includes("address") || q.includes("timing") || q.includes("hours") || q.includes("showroom")) {
      return `Our main showroom is located at Main Market Bazaar, Hyderabad. Showroom timings are 10:00 AM to 8:30 PM (Open all 7 days). Customer Helpline: +91 79936 54636.`;
    }

    return `Thank you for asking! At Bhaskar Jewellery, we offer 100% BIS Hallmarked 22K/24K Gold and 92.5 Sterling Silver. You can reserve any piece for in-showroom collection by clicking 'Pre-Order for Showroom Pickup', or chat with our showroom seller for personalized customizations.`;
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;
    
    setMessages(prev => [...prev, { role: "user", content: text }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAnswer(text);
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
      setIsTyping(false);
    }, 600);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-card border border-border shadow-2xl flex flex-col rounded-xs overflow-hidden"
            style={{ height: "480px" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-neutral-900 text-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-amber-500 text-neutral-950 flex items-center justify-center rounded-xs font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-serif font-bold text-amber-400">Bhaskar Showroom Advisor</p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Assistance
                  </p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50/50 dark:bg-neutral-950/40 text-xs">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-6 h-6 bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0 mt-0.5 rounded-xs">
                      <Bot className="w-3.5 h-3.5 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[80%] px-3 py-2 text-xs leading-relaxed whitespace-pre-line rounded-xs ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground font-medium"
                      : "bg-card text-foreground border border-border/80 shadow-xs"
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-6 h-6 bg-secondary flex items-center justify-center shrink-0 mt-0.5 rounded-xs">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-2 items-center text-muted-foreground text-[11px]">
                  <Bot className="w-4 h-4 text-primary animate-pulse" />
                  <span>Advisor is replying...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="border-t border-border p-2.5 flex gap-2 bg-card">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about rates, pre-orders, hallmark..."
                className="flex-1 bg-transparent border border-border px-3 py-2 text-xs focus:outline-hidden focus:border-primary transition-colors rounded-xs"
                disabled={isTyping}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="bg-primary text-primary-foreground p-2 hover:bg-primary/90 transition-colors disabled:opacity-50 rounded-xs"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 bg-neutral-900 border border-amber-500/40 text-amber-400 p-3.5 shadow-xl hover:bg-neutral-800 transition-colors rounded-full flex items-center gap-2"
        title="Showroom AI Advisor"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-5 h-5 text-white" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} className="flex items-center gap-1.5">
              <MessageCircle className="w-5 h-5" />
              <span className="text-xs font-bold tracking-wider hidden sm:inline text-white">Ask Advisor</span>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </>
  );
}
