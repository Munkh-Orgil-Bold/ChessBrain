import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertGameSchema, insertPuzzleSchema } from "@shared/schema";
import { z } from "zod";

const upload = multer({ 
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pgn', '.epd'];
    const ext = file.originalname.toLowerCase().slice(-4);
    cb(null, allowedTypes.some(type => ext.endsWith(type)));
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Game routes
  app.post("/api/games", async (req, res) => {
    try {
      const gameData = insertGameSchema.parse(req.body);
      const game = await storage.createGame(gameData);
      res.json(game);
    } catch (error) {
      res.status(400).json({ message: "Invalid game data", error });
    }
  });

  app.get("/api/games/history", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const games = await storage.getGameHistory(limit);
      res.json(games);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game history", error });
    }
  });

  app.get("/api/games/:id", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      res.json(game);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game", error });
    }
  });

  app.patch("/api/games/:id", async (req, res) => {
    try {
      const updateData = z.object({
        pgn: z.string().optional(),
        currentFen: z.string().optional(),
        moveCount: z.number().optional(),
        result: z.string().optional(),
        status: z.string().optional(),
      }).parse(req.body);

      const updatedGame = await storage.updateGame(req.params.id, updateData);
      if (!updatedGame) {
        return res.status(404).json({ message: "Game not found" });
      }
      res.json(updatedGame);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error });
    }
  });

  // Puzzle routes
  app.get("/api/puzzles", async (req, res) => {
    try {
      const difficulty = req.query.difficulty as string;
      const puzzles = await storage.getPuzzles(difficulty);
      res.json(puzzles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch puzzles", error });
    }
  });

  app.post("/api/puzzles", async (req, res) => {
    try {
      const puzzleData = insertPuzzleSchema.parse(req.body);
      const puzzle = await storage.createPuzzle(puzzleData);
      res.json(puzzle);
    } catch (error) {
      res.status(400).json({ message: "Invalid puzzle data", error });
    }
  });

  app.post("/api/puzzles/upload", upload.single('puzzleFile'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileContent = req.file.buffer.toString('utf-8');
      const extension = req.file.originalname.toLowerCase().slice(-4);
      
      let puzzles: any[] = [];
      
      if (extension === '.pgn') {
        // Basic PGN parsing - in production, use a proper PGN parser
        const games = fileContent.split('\n\n').filter(section => section.includes('['));
        
        puzzles = games.map((gameSection, index) => {
          const lines = gameSection.split('\n');
          const fenMatch = lines.find(line => line.includes('[FEN'));
          const fen = fenMatch ? fenMatch.match(/"([^"]+)"/)?.[1] : null;
          
          return {
            title: `Imported Puzzle ${index + 1}`,
            fen: fen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
            solution: "e4", // Default - should be parsed from moves
            difficulty: "medium",
            category: "tactic",
            description: "Imported from PGN file",
            rating: 1500
          };
        });
      } else if (extension === '.epd') {
        // EPD format parsing
        const lines = fileContent.split('\n').filter(line => line.trim());
        
        puzzles = lines.map((line, index) => {
          const parts = line.split(';');
          const fen = parts[0].trim();
          const solution = parts[1]?.replace('bm ', '').trim() || 'e4';
          
          return {
            title: `EPD Puzzle ${index + 1}`,
            fen,
            solution,
            difficulty: "medium",
            category: "tactic",
            description: "Imported from EPD file",
            rating: 1500
          };
        });
      }

      // Save puzzles to storage
      const createdPuzzles = await Promise.all(
        puzzles.map(puzzle => storage.createPuzzle(puzzle))
      );

      res.json({ 
        message: `Successfully imported ${createdPuzzles.length} puzzles`,
        puzzles: createdPuzzles 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process puzzle file", error });
    }
  });

  app.patch("/api/puzzles/:id/view", async (req, res) => {
    try {
      await storage.updatePuzzleViews(req.params.id);
      res.json({ message: "View count updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update view count", error });
    }
  });

  // Analysis routes
  app.get("/api/games/:id/analysis", async (req, res) => {
    try {
      const analyses = await storage.getGameAnalysis(req.params.id);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analysis", error });
    }
  });

  app.post("/api/games/:id/analysis", async (req, res) => {
    try {
      const analysisData = {
        gameId: req.params.id,
        moveNumber: req.body.moveNumber,
        evaluation: req.body.evaluation,
        bestMove: req.body.bestMove,
        analysisDepth: req.body.analysisDepth || 12
      };

      const analysis = await storage.createAnalysis(analysisData);
      res.json(analysis);
    } catch (error) {
      res.status(400).json({ message: "Invalid analysis data", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
