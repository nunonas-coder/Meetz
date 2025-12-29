import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register AI routes
  registerChatRoutes(app);
  registerImageRoutes(app);

  // === VENUES ===
  app.get(api.venues.list.path, async (req, res) => {
    try {
      const filters = api.venues.list.input?.parse(req.query);
      const venues = await storage.getVenues(filters);
      res.json(venues);
    } catch (error) {
      console.error('Error fetching venues:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get(api.venues.get.path, async (req, res) => {
    const venue = await storage.getVenue(Number(req.params.id));
    if (!venue) {
      return res.status(404).json({ message: 'Venue not found' });
    }
    res.json(venue);
  });

  // === EVENTS ===
  app.get(api.events.list.path, async (req, res) => {
    try {
      const filters = api.events.list.input?.parse(req.query);
      const events = await storage.getEvents(filters);
      res.json(events);
    } catch (error) {
      console.error('Error fetching events:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get(api.events.get.path, async (req, res) => {
    const event = await storage.getEvent(Number(req.params.id));
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  });

  // === PLANNER ===
  app.post(api.planner.generate.path, async (req, res) => {
    try {
      const input = api.planner.generate.input.parse(req.body);
      
      // Construct prompt for OpenAI
      const prompt = `
        As NAVI, a Doha local expert, suggest 3 distinct plans for:
        - Who: ${input.who}
        - Mood: ${input.mood}
        - Budget Level: ${input.budget} (1=Cheap, 3=Expensive)
        - Area Preference: ${input.area || "Any"}
        - Vouchers Required: ${input.vouchers ? "Yes" : "No"}

        Return a JSON array of 3 objects with these keys:
        - recommendation: Name of place/activity
        - reason: One-line catchy reason why
        - voucherAvailability: boolean
        - mockTravelTime: string (e.g. "15 mins from West Bay")
        
        Focus on real places in Doha like Souq Waqif, Katara, The Pearl, Msheireb, Lusail, West Bay.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content || "{}";
      const result = JSON.parse(content);
      
      // Handle if the result is wrapped in a key like "plans" or direct array
      const plans = Array.isArray(result) ? result : (result.plans || []);
      
      res.json(plans.slice(0, 3));
    } catch (err) {
      console.error('Planner error:', err);
      res.status(500).json({ message: 'Failed to generate plan' });
    }
  });

  // === CHAT (CUSTOM LOGIC) ===
  app.post(api.chat.message.path, async (req, res) => {
    try {
      const { message } = req.body;
      
      // Simple prompt to act as NAVI assistant
      const prompt = `
        You are NAVI, a helpful social assistant for Doha, Qatar.
        User message: "${message}"
        
        Provide a helpful, concise response recommending places or events in Doha.
        Format response as JSON with:
        - response: The text reply
        - suggestions: Array of {id, name, type} for existing venues (mock IDs for now if unknown)
        - actionType: One of 'BOOK', 'SHOW_NEARBY', 'SAVE', 'BUILD_PLAN', 'NONE'
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content || "{}";
      const result = JSON.parse(content);
      
      res.json(result);
    } catch (err) {
      console.error('Chat error:', err);
      res.status(500).json({ message: 'Failed to process chat' });
    }
  });

  // === ADMIN ===
  app.post(api.admin.venues.create.path, async (req, res) => {
    const input = api.admin.venues.create.input.parse(req.body);
    const venue = await storage.createVenue(input);
    res.status(201).json(venue);
  });

  app.put(api.admin.venues.update.path, async (req, res) => {
    const input = api.admin.venues.update.input.parse(req.body);
    const venue = await storage.updateVenue(Number(req.params.id), input);
    if (!venue) return res.status(404).json({ message: 'Venue not found' });
    res.json(venue);
  });

  app.delete(api.admin.venues.delete.path, async (req, res) => {
    await storage.deleteVenue(Number(req.params.id));
    res.status(204).send();
  });

  // === SEED DATA FUNCTION ===
  // Call this manually or on startup if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingVenues = await storage.getVenues();
  if (existingVenues.length > 0) return;

  console.log('Seeding database...');
  
  // Seed Venues
  const venuesData = [
    {
      name: "Sukar Pasha",
      category: "Turkish",
      area: "Katara",
      priceLevel: 3,
      moodTags: ["Fancy", "Outdoor", "Traditional"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"],
      openingHours: "8am - 12am",
      vouchersMyBook: true
    },
    {
      name: "Paper Moon",
      category: "Italian",
      area: "Jaidah Square",
      priceLevel: 3,
      moodTags: ["Romantic", "Business"],
      familyFriendly: false,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1559339352-11d035aa65de"],
      openingHours: "12pm - 11pm",
      vouchersUrbanPoint: true
    },
    {
      name: "Halo",
      category: "Cafe",
      area: "The Pearl",
      priceLevel: 2,
      moodTags: ["Chill", "Study"],
      familyFriendly: true,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1554118811-1e0d58224f24"],
      openingHours: "7am - 11pm",
      vouchersEntertainer: true
    },
    {
      name: "Chapati & Karak",
      category: "Street Food",
      area: "Katara",
      priceLevel: 1,
      moodTags: ["Casual", "Quick"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1565299624946-b28f40a0ae38"],
      openingHours: "24 Hours"
    },
    {
      name: "Nobu Doha",
      category: "Japanese",
      area: "West Bay",
      priceLevel: 3,
      moodTags: ["Fancy", "Party", "View"],
      familyFriendly: false,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1514362545857-3bc16549766b"],
      openingHours: "6pm - 1am"
    }
  ];

  for (const v of venuesData) {
    await storage.createVenue(v);
  }

  // Seed Events
  const eventsData = [
    {
      title: "Qatar International Food Festival",
      type: "Festival",
      dateTime: new Date("2025-02-15T16:00:00"),
      area: "Lusail Boulevard",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "Family"
    },
    {
      title: "Doha Jewelry & Watch Exhibition",
      type: "Exhibition",
      dateTime: new Date("2025-02-20T10:00:00"),
      area: "DECC",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "Luxury"
    }
  ];

  for (const e of eventsData) {
    await storage.createEvent(e);
  }

  console.log('Seeding complete.');
}
