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
  
  // Seed Venues - 25 venues across Doha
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
    },
    {
      name: "Ilios",
      category: "Greek",
      area: "The Pearl",
      priceLevel: 2,
      moodTags: ["Mediterranean", "Romantic"],
      familyFriendly: true,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1544025162-d76694265947"],
      openingHours: "12pm - 11pm",
      vouchersEntertainer: true
    },
    {
      name: "Spice Market",
      category: "Asian Fusion",
      area: "West Bay",
      priceLevel: 3,
      moodTags: ["Fancy", "Date Night"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1555396273-367ea4eb4db5"],
      openingHours: "6pm - 11pm",
      vouchersMyBook: true
    },
    {
      name: "Cut by Wolfgang Puck",
      category: "Steakhouse",
      area: "Msheireb",
      priceLevel: 3,
      moodTags: ["Fancy", "Business", "Special Occasion"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1600891964092-4316c288032e"],
      openingHours: "6pm - 12am"
    },
    {
      name: "Al Manchab",
      category: "Lebanese",
      area: "Souq Waqif",
      priceLevel: 2,
      moodTags: ["Traditional", "Group"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1529006557810-274b9b2fc783"],
      openingHours: "12pm - 12am",
      vouchersEntertainer: true
    },
    {
      name: "Jiwan",
      category: "Qatari",
      area: "Museum of Islamic Art",
      priceLevel: 3,
      moodTags: ["Cultural", "Fine Dining", "View"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1414235077428-338989a2e8c0"],
      openingHours: "12pm - 10pm"
    },
    {
      name: "La Mar",
      category: "Peruvian",
      area: "Lusail",
      priceLevel: 3,
      moodTags: ["Seafood", "Modern"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1551218808-94e220e084d2"],
      openingHours: "12pm - 11pm",
      vouchersUrbanPoint: true
    },
    {
      name: "Fire Lake Grill House",
      category: "American",
      area: "West Bay",
      priceLevel: 2,
      moodTags: ["Casual", "Group", "Sports"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1558030006-450675393462"],
      openingHours: "12pm - 12am",
      vouchersEntertainer: true
    },
    {
      name: "Izu",
      category: "Mediterranean",
      area: "The Pearl",
      priceLevel: 2,
      moodTags: ["Brunch", "Chill"],
      familyFriendly: true,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836"],
      openingHours: "8am - 11pm",
      vouchersMyBook: true
    },
    {
      name: "Morimoto",
      category: "Japanese",
      area: "West Bay",
      priceLevel: 3,
      moodTags: ["Fancy", "Sushi"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1579027989536-b7b1f875659b"],
      openingHours: "6pm - 11pm"
    },
    {
      name: "Coya Doha",
      category: "Latin American",
      area: "Msheireb",
      priceLevel: 3,
      moodTags: ["Party", "Date Night", "Vibrant"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1533777857889-4be7c70b33f7"],
      openingHours: "7pm - 2am",
      vouchersUrbanPoint: true
    },
    {
      name: "The Butcher Shop",
      category: "Steakhouse",
      area: "Al Waab",
      priceLevel: 2,
      moodTags: ["Casual", "Meat Lovers"],
      familyFriendly: true,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1558030006-450675393462"],
      openingHours: "12pm - 11pm",
      vouchersEntertainer: true
    },
    {
      name: "Parisa Souq Waqif",
      category: "Persian",
      area: "Souq Waqif",
      priceLevel: 2,
      moodTags: ["Traditional", "Romantic", "Instagram"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1576866209830-589e1bfbaa4d"],
      openingHours: "12pm - 11pm",
      vouchersMyBook: true
    },
    {
      name: "Ryu",
      category: "Japanese",
      area: "Lusail",
      priceLevel: 3,
      moodTags: ["Omakase", "Fancy"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1553621042-f6e147245754"],
      openingHours: "6pm - 11pm"
    },
    {
      name: "The Cheesecake Factory",
      category: "American",
      area: "The Pearl",
      priceLevel: 2,
      moodTags: ["Casual", "Family", "Desserts"],
      familyFriendly: true,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1551024601-bec78aea704b"],
      openingHours: "11am - 12am",
      vouchersEntertainer: true
    },
    {
      name: "Em Sherif",
      category: "Lebanese",
      area: "West Bay",
      priceLevel: 3,
      moodTags: ["Fancy", "Traditional"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1544025162-d76694265947"],
      openingHours: "12pm - 12am",
      vouchersMyBook: true
    },
    {
      name: "Sora by Endo",
      category: "Japanese",
      area: "Msheireb",
      priceLevel: 3,
      moodTags: ["Sushi", "Fine Dining"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1579871494447-9811cf80d66c"],
      openingHours: "6pm - 11pm"
    },
    {
      name: "Toro Toro",
      category: "Latin American",
      area: "West Bay",
      priceLevel: 3,
      moodTags: ["Party", "Brunch"],
      familyFriendly: false,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836"],
      openingHours: "12pm - 3am",
      vouchersUrbanPoint: true
    },
    {
      name: "Nusret (Salt Bae)",
      category: "Steakhouse",
      area: "The Pearl",
      priceLevel: 3,
      moodTags: ["Fancy", "Instagram", "Special Occasion"],
      familyFriendly: false,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1588168333986-5078d3ae3976"],
      openingHours: "12pm - 1am"
    },
    {
      name: "Sugar & Spice",
      category: "Cafe",
      area: "Aspire",
      priceLevel: 1,
      moodTags: ["Casual", "Breakfast"],
      familyFriendly: true,
      walkableFromMetro: false,
      images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085"],
      openingHours: "7am - 10pm",
      vouchersEntertainer: true
    },
    {
      name: "Karaki Lounge",
      category: "Cafe",
      area: "Msheireb",
      priceLevel: 1,
      moodTags: ["Chill", "Study", "Local"],
      familyFriendly: true,
      walkableFromMetro: true,
      images: ["https://images.unsplash.com/photo-1509042239860-f550ce710b93"],
      openingHours: "24 Hours"
    }
  ];

  for (const v of venuesData) {
    await storage.createVenue(v);
  }

  // Seed Events - 15 events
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
    },
    {
      title: "Katara European Jazz Festival",
      type: "Concert",
      dateTime: new Date("2025-01-25T19:00:00"),
      area: "Katara",
      walkableFromMetro: true,
      priceRange: "QAR 150-350",
      targetAudience: "Adults"
    },
    {
      title: "QNL Book Fair",
      type: "Exhibition",
      dateTime: new Date("2025-03-01T10:00:00"),
      area: "Education City",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "All Ages"
    },
    {
      title: "Lusail Night Market",
      type: "Market",
      dateTime: new Date("2025-01-18T18:00:00"),
      area: "Lusail",
      walkableFromMetro: true,
      priceRange: "Free Entry",
      targetAudience: "Family"
    },
    {
      title: "Doha Comedy Festival",
      type: "Comedy",
      dateTime: new Date("2025-02-10T20:00:00"),
      area: "West Bay",
      walkableFromMetro: true,
      priceRange: "QAR 200-500",
      targetAudience: "Adults"
    },
    {
      title: "Art Night Qatar",
      type: "Exhibition",
      dateTime: new Date("2025-02-28T17:00:00"),
      area: "Msheireb",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "Art Lovers"
    },
    {
      title: "QF Family Weekend",
      type: "Festival",
      dateTime: new Date("2025-02-08T09:00:00"),
      area: "Education City",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "Family"
    },
    {
      title: "Souq Waqif Spring Festival",
      type: "Festival",
      dateTime: new Date("2025-03-15T16:00:00"),
      area: "Souq Waqif",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "All Ages"
    },
    {
      title: "The Pearl Yacht Show",
      type: "Exhibition",
      dateTime: new Date("2025-03-20T10:00:00"),
      area: "The Pearl",
      walkableFromMetro: false,
      priceRange: "QAR 100",
      targetAudience: "Luxury"
    },
    {
      title: "Qatar Airways Grand Prix",
      type: "Sports",
      dateTime: new Date("2025-11-28T17:00:00"),
      area: "Lusail Circuit",
      walkableFromMetro: true,
      priceRange: "QAR 500-2000",
      targetAudience: "Sports Fans"
    },
    {
      title: "MIA Park Movie Night",
      type: "Cinema",
      dateTime: new Date("2025-02-05T19:00:00"),
      area: "Museum of Islamic Art",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "All Ages"
    },
    {
      title: "Aspire Zone Fun Day",
      type: "Sports",
      dateTime: new Date("2025-01-31T08:00:00"),
      area: "Aspire",
      walkableFromMetro: false,
      priceRange: "Free",
      targetAudience: "Family"
    },
    {
      title: "West Bay Gallery Opening",
      type: "Exhibition",
      dateTime: new Date("2025-02-14T18:00:00"),
      area: "West Bay",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "Art Lovers"
    },
    {
      title: "Qatar National Day Celebrations",
      type: "Festival",
      dateTime: new Date("2025-12-18T16:00:00"),
      area: "Corniche",
      walkableFromMetro: true,
      priceRange: "Free",
      targetAudience: "All Ages"
    }
  ];

  for (const e of eventsData) {
    await storage.createEvent(e);
  }

  console.log('Seeding complete with 25 venues and 15 events.');
}
