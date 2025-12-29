import { BottomNav, TopBar } from "@/components/Navigation";
import { IntentCard } from "@/components/Cards";
import { useLocation } from "wouter";
import { Utensils, Calendar, Heart, Users, Sparkles, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-secondary pb-24">
      <TopBar 
        action={
          <div className="flex items-center gap-1 text-sm font-medium text-muted-foreground bg-white/50 px-3 py-1.5 rounded-full backdrop-blur-sm">
            <MapPin className="w-4 h-4 text-primary" />
            <span>Doha, Qatar</span>
          </div>
        } 
      />

      <main className="px-6 pt-6 pb-12 max-w-lg mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h2 className="text-4xl font-display font-extrabold text-foreground leading-[1.1]">
            What's the plan <br />
            <span className="text-primary">for today?</span>
          </h2>
          <p className="text-muted-foreground text-lg">Let's find something amazing.</p>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          <IntentCard
            title="Dining"
            subtitle="Top restaurants"
            icon={Utensils}
            gradient="bg-gradient-to-br from-orange-400 to-rose-500"
            onClick={() => setLocation("/restaurants")}
            delay={0.1}
          />
          <IntentCard
            title="Events"
            subtitle="What's happening"
            icon={Calendar}
            gradient="bg-gradient-to-br from-blue-400 to-indigo-600"
            onClick={() => setLocation("/events")}
            delay={0.2}
          />
          <IntentCard
            title="Date Night"
            subtitle="Romantic spots"
            icon={Heart}
            gradient="bg-gradient-to-br from-pink-400 to-rose-600"
            onClick={() => setLocation("/planner?preset=date")}
            delay={0.3}
          />
          <IntentCard
            title="Family"
            subtitle="Kid friendly"
            icon={Users}
            gradient="bg-gradient-to-br from-teal-400 to-emerald-600"
            onClick={() => setLocation("/planner?preset=family")}
            delay={0.4}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="relative group"
        >
          <button 
            onClick={() => setLocation("/planner")}
            className="w-full relative overflow-hidden rounded-[2rem] bg-foreground p-8 text-left shadow-2xl shadow-purple-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 opacity-20 group-hover:opacity-30 transition-opacity" />
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-purple-500/30 rounded-full blur-3xl" />
            
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white font-display mb-2">Plan for Me</h3>
                <p className="text-gray-400 max-w-[150px]">Let AI curate your perfect outing in seconds.</p>
              </div>
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 group-hover:scale-110 transition-transform">
                <Sparkles className="w-8 h-8 text-purple-300" />
              </div>
            </div>
          </button>
        </motion.div>
      </main>

      <BottomNav />
    </div>
  );
}
