import { pgTable, text, serial, timestamp, jsonb, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const concepts = pgTable("concepts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  problem: text("problem").notNull(),
  what: text("what").notNull(),
  why: text("why").notNull(),
  how: text("how").notNull(),
  where: jsonb("where").$type<string[]>().notNull(),
  who: text("who").notNull(),
  when: text("when").notNull(),
  pseudocode: text("pseudocode"),
  tags: jsonb("tags").$type<string[]>().default([]),
  isFavorite: boolean("is_favorite").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertConceptSchema = createInsertSchema(concepts).omit({
  id: true,
  createdAt: true,
});

export type InsertConcept = z.infer<typeof insertConceptSchema>;
export type Concept = typeof concepts.$inferSelect;

export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  conceptId: integer("concept_id"),
  projectId: integer("project_id"),
  tags: jsonb("tags").$type<string[]>().default([]),
  isCollapsed: boolean("is_collapsed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastMessageAt: timestamp("last_message_at").defaultNow().notNull(),
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
  lastMessageAt: true,
});

export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export const trends = pgTable("trends", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  source: text("source").notNull(),
  sourceUrl: text("source_url"),
  relevanceToUser: text("relevance_to_user").notNull(),
  relatedConcepts: jsonb("related_concepts").$type<string[]>().default([]),
  category: text("category").notNull(),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  readByUser: boolean("read_by_user").default(false),
  userRating: integer("user_rating"),
});

export const insertTrendSchema = createInsertSchema(trends).omit({
  id: true,
  publishedAt: true,
});

export type InsertTrend = z.infer<typeof insertTrendSchema>;
export type Trend = typeof trends.$inferSelect;

export const implementations = pgTable("implementations", {
  id: serial("id").primaryKey(),
  conceptId: integer("concept_id").notNull(),
  chatHistoryId: integer("chat_history_id"),
  projectName: text("project_name").notNull(),
  type: text("type").notNull(),
  tool: text("tool").notNull(),
  language: text("language").notNull(),
  components: jsonb("components").$type<string[]>().default([]),
  learningGoals: jsonb("learning_goals").$type<string[]>().default([]),
  code: text("code"),
  pseudocode: text("pseudocode"),
  flowDiagram: text("flow_diagram"),
  instructions: text("instructions"),
  status: text("status").notNull().default("preview"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertImplementationSchema = createInsertSchema(implementations).omit({
  id: true,
  createdAt: true,
});

export type InsertImplementation = z.infer<typeof insertImplementationSchema>;
export type Implementation = typeof implementations.$inferSelect;
