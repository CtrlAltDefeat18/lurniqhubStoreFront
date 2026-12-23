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

export const nodeHeartbeats = sqliteTable("node_heartbeats", {
  nodeId: text("node_id").primaryKey(),
  label: text("label").notNull(),
  tier: text("tier").notNull(), // PERSONAL LAB | SITE MODULAR | AZURE SA-NORTH
  powerWatts: integer("power_watts").notNull(),
  simSessions: integer("sim_sessions").notNull(),
  syncMode: text("sync_mode").notNull(),
  status: text("status").notNull(), // ONLINE | STANDBY | OFFLINE-AUTONOMOUS
  lastSeenAt: text("last_seen_at").notNull(),
});

export type MilestoneRecord = typeof milestones.$inferSelect;
export type InquiryRecord = typeof inquiries.$inferSelect;
export type NodeHeartbeatRecord = typeof nodeHeartbeats.$inferSelect;
