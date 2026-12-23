import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const milestones = sqliteTable("milestones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull(),
  category: text("category").notNull(), // PILOT | HARDWARE | RESEARCH | PARTNERSHIP
  status: text("status").notNull(), // VERIFIED | ACTIVE | NEXT
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  metric: text("metric").notNull(),
  recordedAt: text("recorded_at").notNull(),
});

export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  refCode: text("ref_code").notNull(),
  track: text("track").notNull(), // follow | invest | school | research
  name: text("name").notNull(),
  email: text("email").notNull(),
  organization: text("organization").notNull().default(""),
  region: text("region").notNull().default(""),
  notes: text("notes").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export type MilestoneRecord = typeof milestones.$inferSelect;
export type InquiryRecord = typeof inquiries.$inferSelect;
