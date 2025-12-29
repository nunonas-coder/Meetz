import { motion } from "framer-motion";
import { MapPin, DollarSign, Star, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Venue, Event } from "@shared/schema";
import { useLogAction } from "@/hooks/use-navi-data";

// --- INTENT CARD (Home Page) ---
interface IntentCardProps {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  gradient: string;
  onClick: () => void;
  delay?: number;
}

export function IntentCard({ title, subtitle, icon: Icon, gradient, onClick, delay = 0 }: IntentCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative w-full aspect-[4/3] rounded-[2rem] p-6 flex flex-col justify-between text-left overflow-hidden shadow-xl shadow-black/5 border border-white/20",
        gradient
      )}
    >
      <div className="relative z-10 bg-white/20 backdrop-blur-md w-12 h-12 rounded-2xl flex items-center justify-center text-white border border-white/30">
        <Icon className="w-6 h-6" />
      </div>
      
      <div className="relative z-10">
        <h3 className="text-2xl font-bold text-white font-display mb-1">{title}</h3>
        <p className="text-white/80 text-sm font-medium">{subtitle}</p>
      </div>

      {/* Decorative circle */}
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
    </motion.button>
  );
}

// --- VENUE CARD ---
interface VenueCardProps {
  venue: Venue;
}

export function VenueCard({ venue }: VenueCardProps) {
  const { mutate: logAction } = useLogAction();

  const handleInteract = (type: "CLICK" | "SAVE") => {
    logAction({
      userId: 1, // Mock user ID
      actionType: type,
      entityType: "VENUE",
      entityId: venue.id,
    });
  };

  // Mock standard image if none provided
  const bgImage = venue.images && venue.images.length > 0 
    ? venue.images[0] 
    : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"; // standard restaurant interior

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
    >
      <div className="aspect-[16/10] overflow-hidden relative">
        <img 
          src={bgImage} 
          alt={venue.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
        
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <div>
            <div className="flex gap-2 mb-2">
              <span className="bg-white/90 backdrop-blur text-xs font-bold px-2 py-1 rounded-lg text-foreground uppercase tracking-wider">
                {venue.category}
              </span>
              {venue.vouchersEntertainer && (
                <span className="bg-primary/90 backdrop-blur text-xs font-bold px-2 py-1 rounded-lg text-white">
                  Vouchers
                </span>
              )}
            </div>
            <h3 className="text-white text-xl font-bold font-display">{venue.name}</h3>
          </div>
        </div>
      </div>

      <div className="p-4 flex items-center justify-between">
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-primary" />
            <span>{venue.area}</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="w-4 h-4 text-green-600" />
            <span>{Array(venue.priceLevel).fill('$').join('')}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
           <button 
             onClick={() => handleInteract("SAVE")}
             className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-pink-50 hover:text-pink-500 transition-colors"
           >
             <Star className="w-5 h-5" />
           </button>
           <button 
             onClick={() => handleInteract("CLICK")}
             className="px-4 py-2 rounded-full bg-foreground text-white font-semibold text-sm hover:bg-primary transition-colors"
           >
             Book
           </button>
        </div>
      </div>
    </motion.div>
  );
}

// --- EVENT CARD ---
interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const date = new Date(event.dateTime);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="flex bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all p-3 gap-4 items-center"
    >
      <div className="flex-shrink-0 w-16 h-16 bg-primary/10 rounded-xl flex flex-col items-center justify-center text-primary font-bold font-display">
        <span className="text-xs uppercase">{date.toLocaleString('default', { month: 'short' })}</span>
        <span className="text-xl">{date.getDate()}</span>
      </div>
      
      <div className="flex-grow">
        <span className="text-xs font-semibold text-primary uppercase tracking-wider">{event.type}</span>
        <h4 className="text-lg font-bold text-foreground leading-tight mb-1">{event.title}</h4>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3" />
          {event.area}
          <span className="mx-1">•</span>
          <span>{event.priceRange || "Free"}</span>
        </div>
      </div>

      <button className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-muted-foreground hover:bg-primary/10 hover:text-primary">
        <CalendarDays className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
