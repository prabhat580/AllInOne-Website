import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Export auth and chat models from blueprints
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// === APP SPECIFIC TABLES ===

export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id), // Link to auth users
  url: text("url").notNull(),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  crawledData: jsonb("crawled_data"), // Stores title, headings, content, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  scanId: integer("scan_id").references(() => scans.id),
  type: text("type").notNull(), // 'seo', 'plagiarism', 'ai_detection', 'adsense'
  result: jsonb("result").notNull(), // The analysis result
  createdAt: timestamp("created_at").defaultNow(),
});

export const rewrites = pgTable("rewrites", {
  id: serial("id").primaryKey(),
  scanId: integer("scan_id").references(() => scans.id),
  originalContent: text("original_content").notNull(),
  rewrittenContent: text("rewritten_content"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const scansRelations = relations(scans, ({ one, many }) => ({
  user: one(users, {
    fields: [scans.userId],
    references: [users.id],
  }),
  reports: many(reports),
  rewrites: many(rewrites),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  scan: one(scans, {
    fields: [reports.scanId],
    references: [scans.id],
  }),
}));

export const rewritesRelations = relations(rewrites, ({ one }) => ({
  scan: one(scans, {
    fields: [rewrites.scanId],
    references: [scans.id],
  }),
}));

// === SCHEMAS ===
export const insertScanSchema = createInsertSchema(scans).omit({ id: true, createdAt: true, crawledData: true, status: true });
export const insertRewriteSchema = createInsertSchema(rewrites).omit({ id: true, createdAt: true, status: true });

// === TYPES ===
export type Scan = typeof scans.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Report = typeof reports.$inferSelect;
export type Rewrite = typeof rewrites.$inferSelect;
