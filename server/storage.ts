import { 
  users, venues, events, staycations, deals, userActions, savedItems,
  type User, type InsertUser,
  type Venue, type InsertVenue,
  type Event, type InsertEvent,
  type Staycation, type InsertStaycation,
  type Deal, type InsertDeal,
  type UserAction, type InsertUserAction,
  type SavedItem, type InsertSavedItem
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, and, or, sql, desc } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Venues
  getVenues(filters?: { 
    area?: string, 
    category?: string, 
    search?: string, 
    hasVoucher?: boolean,
    priceLevel?: number 
  }): Promise<Venue[]>;
  getVenue(id: number): Promise<Venue | undefined>;
  createVenue(venue: InsertVenue): Promise<Venue>;
  updateVenue(id: number, venue: Partial<InsertVenue>): Promise<Venue | undefined>;
  deleteVenue(id: number): Promise<void>;

  // Events
  getEvents(filters?: { area?: string, date?: string, walkableFromMetro?: boolean }): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  
  // Staycations
  getStaycations(): Promise<Staycation[]>;
  createStaycation(staycation: InsertStaycation): Promise<Staycation>;

  // Deals
  getDealsByVenue(venueId: number): Promise<Deal[]>;
  createDeal(deal: InsertDeal): Promise<Deal>;

  // User Actions
  logUserAction(action: InsertUserAction): Promise<UserAction>;
  getSavedItems(userId: number): Promise<SavedItem[]>;
  saveItem(item: InsertSavedItem): Promise<SavedItem>;
}

export class DatabaseStorage implements IStorage {
  // User
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Venues
  async getVenues(filters?: { 
    area?: string, 
    category?: string, 
    search?: string, 
    hasVoucher?: boolean,
    priceLevel?: number 
  }): Promise<Venue[]> {
    let query = db.select().from(venues);
    const conditions = [];

    if (filters?.area && filters.area !== 'Any') {
      conditions.push(ilike(venues.area, `%${filters.area}%`));
    }
    if (filters?.category) {
      conditions.push(eq(venues.category, filters.category));
    }
    if (filters?.priceLevel) {
      conditions.push(eq(venues.priceLevel, filters.priceLevel));
    }
    if (filters?.search) {
      conditions.push(ilike(venues.name, `%${filters.search}%`));
    }
    if (filters?.hasVoucher) {
      conditions.push(or(
        eq(venues.vouchersEntertainer, true),
        eq(venues.vouchersMyBook, true),
        eq(venues.vouchersUrbanPoint, true)
      ));
    }

    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }

    return await query;
  }

  async getVenue(id: number): Promise<Venue | undefined> {
    const [venue] = await db.select().from(venues).where(eq(venues.id, id));
    return venue;
  }

  async createVenue(venue: InsertVenue): Promise<Venue> {
    const [newVenue] = await db.insert(venues).values(venue).returning();
    return newVenue;
  }

  async updateVenue(id: number, venue: Partial<InsertVenue>): Promise<Venue | undefined> {
    const [updatedVenue] = await db.update(venues).set(venue).where(eq(venues.id, id)).returning();
    return updatedVenue;
  }
  
  async deleteVenue(id: number): Promise<void> {
    await db.delete(venues).where(eq(venues.id, id));
  }

  // Events
  async getEvents(filters?: { area?: string, date?: string, walkableFromMetro?: boolean }): Promise<Event[]> {
    let query = db.select().from(events).orderBy(events.dateTime);
    const conditions = [];

    if (filters?.area) {
      conditions.push(ilike(events.area, `%${filters.area}%`));
    }
    if (filters?.walkableFromMetro) {
      conditions.push(eq(events.walkableFromMetro, true));
    }
    // Date filtering would go here, simplified for MVP

    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }
    
    return await query;
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  // Staycations
  async getStaycations(): Promise<Staycation[]> {
    return await db.select().from(staycations);
  }

  async createStaycation(staycation: InsertStaycation): Promise<Staycation> {
    const [newStaycation] = await db.insert(staycations).values(staycation).returning();
    return newStaycation;
  }

  // Deals
  async getDealsByVenue(venueId: number): Promise<Deal[]> {
    return await db.select().from(deals).where(eq(deals.venueId, venueId));
  }

  async createDeal(deal: InsertDeal): Promise<Deal> {
    const [newDeal] = await db.insert(deals).values(deal).returning();
    return newDeal;
  }

  // User Actions
  async logUserAction(action: InsertUserAction): Promise<UserAction> {
    const [newAction] = await db.insert(userActions).values(action).returning();
    return newAction;
  }

  async getSavedItems(userId: number): Promise<SavedItem[]> {
    return await db.select().from(savedItems).where(eq(savedItems.userId, userId)).orderBy(desc(savedItems.createdAt));
  }

  async saveItem(item: InsertSavedItem): Promise<SavedItem> {
    const [saved] = await db.insert(savedItems).values(item).returning();
    return saved;
  }
}

export const storage = new DatabaseStorage();
