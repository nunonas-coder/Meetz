import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations, sql } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // Simple placeholder, or use Replit Auth later
  createdAt: timestamp("created_at").defaultNow(),
});

export const venues = pgTable("venues", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'Italian', 'Cafe'
  area: text("area").notNull(), // 'West Bay', 'Pearl'
  priceLevel: integer("price_level").notNull(), // 1-3
  moodTags: text("mood_tags").array(), // PG array for tags
  familyFriendly: boolean("family_friendly").default(false),
  walkableFromMetro: boolean("walkable_from_metro").default(false),
  images: text("images").array(),
  openingHours: text("opening_hours"),
  sponsored: boolean("sponsored").default(false),
  vouchersEntertainer: boolean("vouchers_entertainer").default(false),
  vouchersMyBook: boolean("vouchers_my_book").default(false),
  vouchersUrbanPoint: boolean("vouchers_urban_point").default(false),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(), // 'Concert', 'Exhibition'
  venueId: integer("venue_id").references(() => venues.id), // Relation to venue
  dateTime: timestamp("date_time").notNull(),
  targetAudience: text("target_audience"),
  priceRange: text("price_range"), // "100-200"
  area: text("area").notNull(),
  walkableFromMetro: boolean("walkable_from_metro").default(false),
});

export const staycations = pgTable("staycations", {
  id: serial("id").primaryKey(),
  hotelName: text("hotel_name").notNull(),
  area: text("area").notNull(),
  priceRange: text("price_range"),
  includes: text("includes").array(),
  commissionRate: integer("commission_rate"), // or decimal, keeping integer for simplicity * 100
  availability: text("availability"), // "Weekend", "Weekday"
});

export const deals = pgTable("deals", {
  id: serial("id").primaryKey(),
  partner: text("partner").notNull(), // 'ENTERTAINER', 'MYBOOK', 'URBANPOINT'
  venueId: integer("venue_id").references(() => venues.id),
  validDays: text("valid_days").array(),
  conditions: text("conditions"),
});

export const userActions = pgTable("user_actions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id), // Link to user
  actionType: text("action_type").notNull(), // 'VIEW', 'CLICK', 'BOOK', 'VOUCHER_CLICK', 'SAVE'
  entityType: text("entity_type").notNull(), // 'VENUE', 'EVENT'
  entityId: integer("entity_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const savedItems = pgTable("saved_items", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  entityType: text("entity_type").notNull(),
  entityId: integer("entity_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === CHAT MODELS (Required for AI Integration) ===

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// === RELATIONS ===

export const venuesRelations = relations(venues, ({ many }) => ({
  events: many(events),
  deals: many(deals),
}));

export const eventsRelations = relations(events, ({ one }) => ({
  venue: one(venues, {
    fields: [events.venueId],
    references: [venues.id],
  }),
}));

export const dealsRelations = relations(deals, ({ one }) => ({
  venue: one(venues, {
    fields: [deals.venueId],
    references: [venues.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertVenueSchema = createInsertSchema(venues).omit({ id: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export const insertStaycationSchema = createInsertSchema(staycations).omit({ id: true });
export const insertDealSchema = createInsertSchema(deals).omit({ id: true });
export const insertUserActionSchema = createInsertSchema(userActions).omit({ id: true, createdAt: true });
export const insertSavedItemSchema = createInsertSchema(savedItems).omit({ id: true, createdAt: true });

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

// === TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Venue = typeof venues.$inferSelect;
export type InsertVenue = z.infer<typeof insertVenueSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type Staycation = typeof staycations.$inferSelect;
export type InsertStaycation = z.infer<typeof insertStaycationSchema>;

export type Deal = typeof deals.$inferSelect;
export type InsertDeal = z.infer<typeof insertDealSchema>;

export type UserAction = typeof userActions.$inferSelect;
export type InsertUserAction = z.infer<typeof insertUserActionSchema>;

export type SavedItem = typeof savedItems.$inferSelect;
export type InsertSavedItem = z.infer<typeof insertSavedItemSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
