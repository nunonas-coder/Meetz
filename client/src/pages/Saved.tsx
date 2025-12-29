import { BottomNav, TopBar } from "@/components/Navigation";
import { Heart } from "lucide-react";

export default function Saved() {
  return (
    <div className="min-h-screen bg-secondary pb-24">
      <TopBar title="Saved" />

      <main className="flex flex-col items-center justify-center h-[60vh] px-6 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <Heart className="w-8 h-8 text-gray-300" />
        </div>
        <h2 className="text-xl font-bold font-display text-foreground mb-2">No saved items yet</h2>
        <p className="text-muted-foreground text-sm max-w-xs">
          Tap the heart icon on any venue or event to save it for later.
        </p>
      </main>

      <BottomNav />
    </div>
  );
}
