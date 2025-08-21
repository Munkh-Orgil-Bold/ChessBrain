import { useState, useCallback, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Chess } from "chess.js";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getBestMove, getRandomMove } from "@/utils/chess-ai";
import type { Game, InsertGame } from "@shared/schema";

export function useChessGame() {
  const [game] = useState(() => new Chess());
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const [aiDepth, setAiDepth] = useState(3);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const startGameMutation = useMutation({
    mutationFn: async (gameData: InsertGame) => {
      const res = await apiRequest("POST", "/api/games", gameData);
      return await res.json();
    },
    onSuccess: (newGame: Game) => {
      setCurrentGame(newGame);
      game.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/games'] });
      toast({
        title: "Тоглоом эхлэлээ",
        description: `${newGame.gameMode} төрлийн тоглоом эхлэлээ`,
      });
      
      // Start AI vs AI game automatically
      if (newGame.gameMode === 'ai-vs-ai') {
        setTimeout(() => makeAiMove(), 1500); // Delay to show starting position
      }
    },
    onError: () => {
      toast({
        title: "Алдаа",
        description: "Тоглоом эхлэхэд алдаа гарлаа",
        variant: "destructive",
      });
    },
  });

  const updateGameMutation = useMutation({
    mutationFn: async ({ gameId, pgn, currentFen, moveCount }: {
      gameId: string;
      pgn: string;
      currentFen: string;
      moveCount: number;
    }) => {
      const res = await apiRequest("PATCH", `/api/games/${gameId}`, {
        pgn,
        currentFen,
        moveCount,
      });
      return await res.json();
    },
    onSuccess: (updatedGame: Game) => {
      setCurrentGame(updatedGame);
      queryClient.invalidateQueries({ queryKey: ['/api/games'] });
    },
  });

  // AI move function
  const makeAiMove = useCallback(async () => {
    if (!currentGame || isAiThinking) return;
    
    // For ai-vs-human mode: AI plays as black, so only move when it's black's turn
    if (currentGame.gameMode === 'ai-vs-human' && game.turn() !== 'b') return;
    
    // For ai-vs-ai mode: AI plays both colors
    if (currentGame.gameMode !== 'ai-vs-human' && currentGame.gameMode !== 'ai-vs-ai') return;

    setIsAiThinking(true);

    setTimeout(() => {
      try {
        const aiMove = aiDepth <= 1 ? getRandomMove(game) : getBestMove(game, aiDepth);
        
        if (aiMove) {
          const move = game.move(aiMove);
          if (move) {
            updateGameMutation.mutate({
              gameId: currentGame.id,
              pgn: game.pgn(),
              currentFen: game.fen(),
              moveCount: game.history().length,
            });

            // Check for game end
            if (game.isGameOver()) {
              let result = '*';
              if (game.isCheckmate()) {
                result = game.turn() === 'w' ? '0-1' : '1-0';
              } else if (game.isDraw()) {
                result = '1/2-1/2';
              }
              
              toast({
                title: "Тоглоом дууслаа",
                description: game.isCheckmate() ? 
                  (currentGame.gameMode === 'ai-vs-ai' ? 
                    (result === '1-0' ? "Цагаан AI ялсан!" : "Хар AI ялсан!") : 
                    "AI мат хийлээ!") : "Тэнцээ!",
              });
            }
          }
        }
      } catch (error) {
        console.error("AI move error:", error);
      } finally {
        setIsAiThinking(false);
        
        // For ai-vs-ai mode, continue the game after a short delay
        if (currentGame.gameMode === 'ai-vs-ai' && !game.isGameOver()) {
          setTimeout(() => makeAiMove(), 1000 + Math.random() * 1500);
        }
      }
    }, 500 + Math.random() * 1000); // Random delay between 0.5-1.5 seconds for realism
  }, [game, currentGame, aiDepth, isAiThinking, updateGameMutation, toast]);

  const startNewGame = useCallback((gameMode: string) => {
    const gameData: InsertGame = {
      gameMode,
      whitePlayer: gameMode === 'ai-vs-human' ? 'User' : 'Player 1',
      blackPlayer: gameMode === 'ai-vs-human' ? 'AI' : 'Player 2',
      pgn: '',
      currentFen: game.fen(),
      moveCount: 0,
      aiDepth: aiDepth,
    };

    startGameMutation.mutate(gameData);
  }, [game, aiDepth, startGameMutation]);

  const makeMove = useCallback((from: string, to: string) => {
    if (!currentGame) return false;

    try {
      const move = game.move({ from, to, promotion: 'q' });
      if (move) {
        updateGameMutation.mutate({
          gameId: currentGame.id,
          pgn: game.pgn(),
          currentFen: game.fen(),
          moveCount: game.history().length,
        });

        // Check for game end
        if (game.isGameOver()) {
          let result = '*';
          if (game.isCheckmate()) {
            result = game.turn() === 'w' ? '0-1' : '1-0';
          } else if (game.isDraw()) {
            result = '1/2-1/2';
          }
          
          // TODO: Update game status to completed
          toast({
            title: "Тоглоом дууслаа",
            description: game.isCheckmate() ? "Мат!" : "Тэнцээ!",
          });
        }
        
        // Trigger AI move after human move in ai-vs-human mode
        if (currentGame.gameMode === 'ai-vs-human' && game.turn() === 'b') {
          setTimeout(() => makeAiMove(), 100);
        }
        
        // For ai-vs-ai mode, trigger AI move after any move
        if (currentGame.gameMode === 'ai-vs-ai' && !game.isGameOver()) {
          setTimeout(() => makeAiMove(), 1000 + Math.random() * 1000);
        }
        
        return true; // Move successful
      }
      return false; // Move failed
    } catch (error) {
      toast({
        title: "Буруу нүүдэл",
        description: "Энэ нүүдэл зөвшөөрөгдөхгүй байна",
        variant: "destructive",
      });
      return false;
    }
  }, [game, currentGame, updateGameMutation, toast, makeAiMove]);

  const resetGame = useCallback(() => {
    game.reset();
    setCurrentGame(null);
    toast({
      title: "Тоглоом дахин эхлэлээ",
      description: "Шинэ тоглоом эхлэхийн тулд төрлөө сонгоно уу",
    });
  }, [game, toast]);

  const exportPGN = useCallback(() => {
    if (!currentGame) return;

    const pgn = game.pgn();
    const blob = new Blob([pgn], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chess-game-${currentGame.id}.pgn`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "PGN татагдлаа",
      description: "Тоглолтын PGN файл амжилттай татагдлаа",
    });
  }, [game, currentGame, toast]);

  return {
    game,
    currentGame,
    isGameActive: !!currentGame,
    startNewGame,
    makeMove,
    resetGame,
    exportPGN,
    isStartingGame: startGameMutation.isPending,
    isUpdatingGame: updateGameMutation.isPending,
    aiDepth,
    setAiDepth,
    isAiThinking,
  };
}
