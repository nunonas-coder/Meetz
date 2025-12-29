import { cn } from "@/lib/utils";

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: React.ElementType;
}

export function FilterChip({ label, active, onClick, icon: Icon }: FilterChipProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap border",
        active
          ? "bg-foreground text-white border-foreground shadow-lg shadow-black/10 scale-105"
          : "bg-white text-muted-foreground border-gray-200 hover:border-gray-300 hover:bg-gray-50"
      )}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {label}
    </button>
  );
}

export function ChipScroller({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-auto scrollbar-hide py-2">
      <div className="flex gap-2 px-6 w-max">
        {children}
      </div>
    </div>
  );
}
