import { useState, useRef, useEffect } from "react";
import { BottomNav, TopBar } from "@/components/Navigation";
import { useChat } from "@/hooks/use-navi-data";
import { Send, User, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I\'m NAVI. I can help you find the perfect place to eat, an event to attend, or plan a whole day out. What are you in the mood for?' }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { mutate: sendMessage, isPending } = useChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput("");

    sendMessage({ message: userMsg }, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      },
      onError: () => {
        setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Try again?" }]);
      }
    });
  };

  const suggestions = ["Romantic dinner in Pearl", "Family activities today", "Cheap eats Msheireb"];

  return (
    <div className="flex flex-col h-screen bg-secondary">
      <TopBar title="Assistant" />

      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-3 max-w-[85%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
              msg.role === 'user' ? "bg-gray-200" : "bg-primary text-white"
            )}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>
            
            <div className={cn(
              "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
              msg.role === 'user' 
                ? "bg-white text-foreground rounded-tr-none" 
                : "bg-white text-foreground rounded-tl-none border border-gray-100"
            )}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        {isPending && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="flex gap-3 max-w-[85%]"
          >
             <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0">
               <Sparkles className="w-4 h-4" />
             </div>
             <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 flex gap-1 items-center">
               <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" />
               <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-100" />
               <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-200" />
             </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100 pb-24">
        {/* Chips */}
        {messages.length < 3 && (
          <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
            {suggestions.map(s => (
              <button
                key={s}
                onClick={() => { setInput(s); }}
                className="bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-full text-xs font-medium text-gray-600 whitespace-nowrap hover:bg-gray-100"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        
        <div className="relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask NAVI..."
            className="w-full bg-secondary border-0 rounded-2xl px-4 py-4 pr-12 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isPending}
            className="absolute right-2 top-2 p-2 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <BottomNav />
    </div>
  );
}
