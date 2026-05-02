import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(), // 'entrepreneur' | 'investor'
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  location: text("location"),
  sector: text("sector"),
  linkedinUrl: text("linkedin_url"),
  websiteUrl: text("website_url"),
  investmentRange: text("investment_range"),
  portfolioSize: integer("portfolio_size"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
