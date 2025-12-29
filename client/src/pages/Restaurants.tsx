import { useState } from "react";
import { BottomNav, TopBar } from "@/components/Navigation";
import { VenueCard } from "@/components/Cards";
import { FilterChip, ChipScroller } from "@/components/Chips";
import { useVenues } from "@/hooks/use-navi-data";
import { Loader2, Search } from "lucide-react";
import { motion } from "framer-motion";

export default function Restaurants() {
  const [activeArea, setActiveArea] = useState<string | undefined>(undefined);
  const [hasVoucher, setHasVoucher] = useState(false);
  
  const { data: venues, isLoading } = useVenues({
    area: activeArea === 'All' ? undefined : activeArea,
    hasVoucher: hasVoucher ? true : undefined,
    category: undefined, // Could add category filters too
  });

  const areas = ["All", "West Bay", "The Pearl", "Msheireb", "Lusail", "Katara"];

  return (
    <div className="min-h-screen bg-secondary pb-24">
      <TopBar title="Dining" />

      {/* Sticky Filter Bar */}
      <div className="sticky top-16 z-30 bg-secondary/95 backdrop-blur-sm border-b border-gray-200/50 pb-2 pt-2">
        <ChipScroller>
          {areas.map((area) => (
            <FilterChip
              key={area}
              label={area}
              active={activeArea === area || (area === "All" && !activeArea)}
              onClick={() => setActiveArea(area === "All" ? undefined : area)}
            />
          ))}
          <FilterChip
            label="With Vouchers"
            active={hasVoucher}
            onClick={() => setHasVoucher(!hasVoucher)}
            icon={undefined} // Could use a ticket icon
          />
        </ChipScroller>
      </div>

      <main className="px-6 pt-6 max-w-lg mx-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
            <p>Finding the best spots...</p>
          </div>
        ) : !venues || venues.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground text-center">
            <Search className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">No places found</p>
            <p className="text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="space-y-6">
            {venues.map((venue, index) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <VenueCard venue={venue} />
              </motion.div>
            ))}
          </div>
        )}
      </main>
      
      <BottomNav />
    </div>
  );
}
