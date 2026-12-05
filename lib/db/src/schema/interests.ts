import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const interestsTable = pgTable("interests", {
  id: serial("id").primaryKey(),
  investorId: integer("investor_id").notNull(),
  startupId: integer("startup_id").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInterestSchema = createInsertSchema(interestsTable).omit({ id: true, createdAt: true });
export type InsertInterest = z.infer<typeof insertInterestSchema>;
export type Interest = typeof interestsTable.$inferSelect;
