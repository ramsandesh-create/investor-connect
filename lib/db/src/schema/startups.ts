import { pgTable, serial, text, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const startupsTable = pgTable("startups", {
  id: serial("id").primaryKey(),
  founderId: integer("founder_id").notNull(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description"),
  sector: text("sector").notNull(),
  stage: text("stage").notNull(), // idea | pre_seed | seed | series_a | series_b | growth
  fundingGoal: numeric("funding_goal"),
  fundingRaised: numeric("funding_raised").default("0"),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  pitchDeckUrl: text("pitch_deck_url"),
  teamSize: integer("team_size"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStartupSchema = createInsertSchema(startupsTable).omit({ id: true, createdAt: true });
export type InsertStartup = z.infer<typeof insertStartupSchema>;
export type Startup = typeof startupsTable.$inferSelect;
