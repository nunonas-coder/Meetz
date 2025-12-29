## Packages
framer-motion | Essential for smooth page transitions and micro-interactions
date-fns | Formatting dates for events and planners
lucide-react | Already in base stack but emphasizing usage for all icons
clsx | Utility for conditional classes (often with tailwind-merge)
tailwind-merge | Utility for merging tailwind classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["'Inter'", "sans-serif"],
  display: ["'Outfit'", "sans-serif"],
}
Mobile-first design approach is critical.
All API hooks should be generated in client/src/hooks/use-*.ts
