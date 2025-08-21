import {
  users,
  games,
  puzzles,
  gameAnalysis,
  type User,
  type UpsertUser,
  type InsertUser,
  type Game,
  type InsertGame,
  type Puzzle,
  type InsertPuzzle,
  type GameAnalysis,
  type InsertAnalysis,
} from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername?(username: string): Promise<User | undefined>;
  createUser?(user: InsertUser): Promise<User>;

  // Game methods
  getGame(id: string): Promise<Game | undefined>;
  createGame(game: InsertGame): Promise<Game>;
  updateGame(id: string, updates: Partial<Game>): Promise<Game | undefined>;
  getGameHistory(limit?: number): Promise<Game[]>;
  getUserGames(userId: string): Promise<Game[]>;

  // Puzzle methods
  getPuzzle(id: string): Promise<Puzzle | undefined>;
  createPuzzle(puzzle: InsertPuzzle): Promise<Puzzle>;
  getPuzzles(difficulty?: string): Promise<Puzzle[]>;
  updatePuzzleViews(id: string): Promise<void>;

  // Analysis methods
  createAnalysis(analysis: InsertAnalysis): Promise<GameAnalysis>;
  getGameAnalysis(gameId: string): Promise<GameAnalysis[]>;
}

export class DatabaseStorage implements IStorage {
  // User methods (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Game methods
  async getGame(id: string): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game;
  }

  async createGame(insertGame: InsertGame): Promise<Game> {
    const [game] = await db
      .insert(games)
      .values({
        ...insertGame,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return game;
  }

  async updateGame(id: string, updates: Partial<Game>): Promise<Game | undefined> {
    const [game] = await db
      .update(games)
      .set(updates)
      .where(eq(games.id, id))
      .returning();
    return game;
  }

  async getGameHistory(limit: number = 10): Promise<Game[]> {
    return await db.select().from(games).limit(limit);
  }

  async getUserGames(userId: string): Promise<Game[]> {
    return await db.select().from(games).where(
      eq(games.whitePlayer, userId)
    );
  }

  // Puzzle methods
  async getPuzzle(id: string): Promise<Puzzle | undefined> {
    const [puzzle] = await db.select().from(puzzles).where(eq(puzzles.id, id));
    return puzzle;
  }

  async createPuzzle(insertPuzzle: InsertPuzzle): Promise<Puzzle> {
    const [puzzle] = await db
      .insert(puzzles)
      .values({
        ...insertPuzzle,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return puzzle;
  }

  async getPuzzles(difficulty?: string): Promise<Puzzle[]> {
    let query = db.select().from(puzzles);
    
    if (difficulty && difficulty !== 'all') {
      query = query.where(eq(puzzles.difficulty, difficulty));
    }

    return await query;
  }

  async updatePuzzleViews(id: string): Promise<void> {
    await db
      .update(puzzles)
      .set({ viewCount: sql`${puzzles.viewCount} + 1` })
      .where(eq(puzzles.id, id));
  }

  // Analysis methods
  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<GameAnalysis> {
    const [analysis] = await db
      .insert(gameAnalysis)
      .values({
        ...insertAnalysis,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return analysis;
  }

  async getGameAnalysis(gameId: string): Promise<GameAnalysis[]> {
    return await db
      .select()
      .from(gameAnalysis)
      .where(eq(gameAnalysis.gameId, gameId));
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private games: Map<string, Game>;
  private puzzles: Map<string, Puzzle>;
  private analyses: Map<string, GameAnalysis>;

  constructor() {
    this.users = new Map();
    this.games = new Map();
    this.puzzles = new Map();
    this.analyses = new Map();

    // Seed with some initial puzzles
    this.seedPuzzles();
  }

  // User methods (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const id = userData.id || randomUUID();
    const user: User = {
      ...userData,
      id,
      createdAt: userData.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  private seedPuzzles() {
    const initialPuzzles: InsertPuzzle[] = [
      {
        title: "Мат 2-оор",
        fen: "rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 0 1",
        solution: "Qh5+",
        difficulty: "medium",
        category: "mate",
        description: "Цагаан тоглож, 2 нүүдэлд мат хийнэ үү?",
        rating: 1547
      },
      {
        title: "Эндгэйм",
        fen: "8/8/8/8/8/8/R7/K6k w - - 0 1",
        solution: "Ra2",
        difficulty: "hard",
        category: "endgame",
        description: "Цагаан хэрхэн ялна вэ?",
        rating: 1823
      },
      {
        title: "Бяцгалтын тактик",
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 1",
        solution: "Nxe4",
        difficulty: "easy",
        category: "tactic",
        description: "Бяцгалт олж цагаан материал ялна уу?",
        rating: 1654
      }
    ];

    initialPuzzles.forEach(puzzle => {
      this.createPuzzle(puzzle);
    });
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === username, // Changed from username to email for Replit Auth
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Game methods
  async getGame(id: string): Promise<Game | undefined> {
    return this.games.get(id);
  }

  async createGame(insertGame: InsertGame): Promise<Game> {
    const id = randomUUID();
    const game: Game = {
      ...insertGame,
      id,
      result: insertGame.result || null,
      status: insertGame.status || "active",
      aiDepth: insertGame.aiDepth || 3,
      moveCount: insertGame.moveCount || 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    this.games.set(id, game);
    return game;
  }

  async updateGame(id: string, updates: Partial<Game>): Promise<Game | undefined> {
    const game = this.games.get(id);
    if (!game) return undefined;

    const updatedGame = { ...game, ...updates };
    this.games.set(id, updatedGame);
    return updatedGame;
  }

  async getGameHistory(limit: number = 10): Promise<Game[]> {
    const games = Array.from(this.games.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
    return games;
  }

  async getUserGames(userId: string): Promise<Game[]> {
    return Array.from(this.games.values()).filter(
      game => game.whitePlayer === userId || game.blackPlayer === userId
    );
  }

  // Puzzle methods
  async getPuzzle(id: string): Promise<Puzzle | undefined> {
    return this.puzzles.get(id);
  }

  async createPuzzle(insertPuzzle: InsertPuzzle): Promise<Puzzle> {
    const id = randomUUID();
    const puzzle: Puzzle = {
      ...insertPuzzle,
      id,
      description: insertPuzzle.description || null,
      rating: insertPuzzle.rating || 1500,
      viewCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.puzzles.set(id, puzzle);
    return puzzle;
  }

  async getPuzzles(difficulty?: string): Promise<Puzzle[]> {
    let puzzles = Array.from(this.puzzles.values());
    
    if (difficulty && difficulty !== 'all') {
      puzzles = puzzles.filter(puzzle => puzzle.difficulty === difficulty);
    }

    return puzzles.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  async updatePuzzleViews(id: string): Promise<void> {
    const puzzle = this.puzzles.get(id);
    if (puzzle) {
      puzzle.viewCount += 1;
      this.puzzles.set(id, puzzle);
    }
  }

  // Analysis methods
  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<GameAnalysis> {
    const id = randomUUID();
    const analysis: GameAnalysis = {
      ...insertAnalysis,
      id,
      evaluation: insertAnalysis.evaluation || null,
      bestMove: insertAnalysis.bestMove || null,
      analysisDepth: insertAnalysis.analysisDepth || 12,
      createdAt: new Date().toISOString(),
    };
    this.analyses.set(id, analysis);
    return analysis;
  }

  async getGameAnalysis(gameId: string): Promise<GameAnalysis[]> {
    return Array.from(this.analyses.values()).filter(
      analysis => analysis.gameId === gameId
    );
  }
}

// Use in-memory storage for now, can switch to DatabaseStorage later
export const storage = new MemStorage();
