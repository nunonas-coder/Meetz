import { useState } from "react";
import { BottomNav, TopBar } from "@/components/Navigation";
import { EventCard } from "@/components/Cards";
import { useEvents } from "@/hooks/use-navi-data";
import { Loader2, CalendarX } from "lucide-react";
import { motion } from "framer-motion";

export default function Events() {
  const { data: events, isLoading } = useEvents();

  return (
    <div className="min-h-screen bg-secondary pb-24">
      <TopBar title="Events" />

      <main className="px-6 pt-6 max-w-lg mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold font-display text-foreground">Upcoming</h2>
          <p className="text-muted-foreground">Don't miss out on what's happening.</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
            <p>Loading events...</p>
          </div>
        ) : !events || events.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground text-center">
            <CalendarX className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">No events found</p>
            <p className="text-sm">Check back later for updates</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <EventCard event={event} />
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
