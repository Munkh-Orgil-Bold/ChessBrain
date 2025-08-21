import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  whitePlayer: text("white_player").notNull(),
  blackPlayer: text("black_player").notNull(),
  gameMode: text("game_mode").notNull(), // 'ai-vs-human', 'human-vs-human', 'ai-vs-ai'
  pgn: text("pgn").notNull(),
  result: text("result"), // '1-0', '0-1', '1/2-1/2', '*'
  status: text("status").notNull().default("active"), // 'active', 'completed', 'abandoned'
  aiDepth: integer("ai_depth").default(3),
  currentFen: text("current_fen").notNull(),
  moveCount: integer("move_count").notNull().default(0),
  createdAt: varchar("created_at").notNull(),
  completedAt: varchar("completed_at"),
});

export const puzzles = pgTable("puzzles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  fen: text("fen").notNull(),
  solution: text("solution").notNull(), // Best move(s) in algebraic notation
  difficulty: text("difficulty").notNull(), // 'easy', 'medium', 'hard'
  category: text("category").notNull(), // 'mate', 'tactic', 'endgame'
  description: text("description"),
  rating: integer("rating").default(1500),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: varchar("created_at").notNull(),
});

export const gameAnalysis = pgTable("game_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameId: varchar("game_id").references(() => games.id).notNull(),
  moveNumber: integer("move_number").notNull(),
  evaluation: text("evaluation"), // Engine evaluation like +0.3, -1.2, #3
  bestMove: text("best_move"),
  analysisDepth: integer("analysis_depth").default(12),
  createdAt: varchar("created_at").notNull(),
});

export const upsertUserSchema = createInsertSchema(users);
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertGameSchema = createInsertSchema(games).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertPuzzleSchema = createInsertSchema(puzzles).omit({
  id: true,
  createdAt: true,
  viewCount: true,
});

export const insertAnalysisSchema = createInsertSchema(gameAnalysis).omit({
  id: true,
  createdAt: true,
});

export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;

export type InsertPuzzle = z.infer<typeof insertPuzzleSchema>;
export type Puzzle = typeof puzzles.$inferSelect;

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type GameAnalysis = typeof gameAnalysis.$inferSelect;
