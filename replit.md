# NAVI - Social Decision Engine for Doha

## Overview
NAVI is a social decision engine that helps users discover dining, events, and activities in Doha, Qatar. It provides AI-powered planning suggestions and a beautiful mobile-first interface.

## Features
- **Home**: Quick access to dining, events, date night, family activities, and AI planner
- **Restaurants**: Browse 25+ venues with filters (area, budget, vouchers, metro walkable)
- **Events**: Discover 15+ events in Doha with date filtering
- **Planner**: AI-powered 4-step wizard that generates personalized plans
- **Chat**: NAVI AI assistant for recommendations
- **Saved**: Save favorite venues and events
- **Admin**: Simple CRUD for managing venues (no auth - demo mode)

## Tech Stack
- Frontend: React + Vite + TypeScript + Tailwind CSS
- Backend: Express.js + TypeScript
- Database: PostgreSQL with Drizzle ORM
- AI: OpenAI via Replit AI Integrations (no API key needed)

## Project Structure
```
client/
  src/
    pages/         # All page components (Home, Restaurants, Events, etc.)
    components/    # Shared components (Cards, Navigation, etc.)
    hooks/         # Custom React hooks
    lib/           # Utilities (queryClient, etc.)
server/
  routes.ts        # API routes + seed data
  storage.ts       # Database storage layer
  db.ts            # Database connection
  replit_integrations/  # AI integration modules
shared/
  schema.ts        # Drizzle schema + Zod types
  routes.ts        # API contract definitions
```

## Database Models
- **Venues**: Restaurants, cafes with area, price level, voucher availability
- **Events**: Concerts, exhibitions, festivals with dates
- **Staycations**: Hotel packages
- **Deals**: Voucher partnerships (Entertainer, MyBook, UrbanPoint)
- **UserActions**: Analytics tracking
- **SavedItems**: User saves

## API Endpoints
- `GET /api/venues` - List venues with filters
- `GET /api/events` - List events with filters
- `POST /api/planner` - Generate AI plans
- `POST /api/chat` - Chat with NAVI assistant
- `POST /api/admin/venues` - Create venue (admin)
- `PUT /api/admin/venues/:id` - Update venue (admin)
- `DELETE /api/admin/venues/:id` - Delete venue (admin)

## Areas Covered
West Bay, The Pearl, Lusail, Msheireb, Katara, Souq Waqif, Aspire, Al Waab, Education City

## Recent Changes
- December 2024: Initial MVP with 25 venues and 15 events seeded
- AI-powered planner and chat using OpenAI via Replit AI Integrations
- Mobile-first Apple-like design with smooth animations
