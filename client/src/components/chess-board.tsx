import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RotateCcw } from "lucide-react";
import { Chess } from "chess.js";
import type { Game } from "@shared/schema";

interface ChessBoardProps {
  game: Chess;
  currentGame: Game | null;
  onMove: (from: string, to: string) => void;
  onReset: () => void;
  aiDepth: number;
  setAiDepth: (depth: number) => void;
  isAiThinking: boolean;
}

export default function ChessBoard({ game, currentGame, onMove, onReset, aiDepth, setAiDepth, isAiThinking }: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [board, setBoard] = useState<any[][]>([]);
  const [currentFen, setCurrentFen] = useState<string>('');

  // Chess piece Unicode symbols
  const pieceSymbols: { [key: string]: string } = {
    'wK': '♔', 'wQ': '♕', 'wR': '♖', 'wB': '♗', 'wN': '♘', 'wP': '♙',
    'bK': '♚', 'bQ': '♛', 'bR': '♜', 'bB': '♝', 'bN': '♞', 'bP': '♟'
  };

  // Update board when FEN changes
  useEffect(() => {
    const fen = game.fen();
    if (fen !== currentFen) {
      setCurrentFen(fen);
      setBoard(game.board());
    }
  }, [game, currentGame, currentFen]);

  // Handle square click
  const handleSquareClick = (row: number, col: number) => {
    const square = String.fromCharCode(97 + col) + (8 - row); // Convert to chess notation (e.g., 'e4')
    
    if (selectedSquare) {
      // Check if move is valid without modifying game state
      try {
        // Create a copy to test the move
        const testGame = new Chess(game.fen());
        const move = testGame.move({
          from: selectedSquare,
          to: square,
          promotion: 'q' // Always promote to queen
        });

        if (move) {
          // Valid move - let the parent handle it
          onMove(selectedSquare, square);
          setSelectedSquare(null);
        } else {
          // Invalid move, just select new square if it has a piece
          if (board[row][col]) {
            setSelectedSquare(square);
          } else {
            setSelectedSquare(null);
          }
        }
      } catch (error) {
        // Invalid move, just select new square if it has a piece
        if (board[row][col]) {
          setSelectedSquare(square);
        } else {
          setSelectedSquare(null);
        }
      }
    } else {
      // Select square if it has a piece
      if (board[row][col]) {
        setSelectedSquare(square);
      }
    }
  };

  const currentPlayer = game.turn() === 'w' ? 'Цагаан' : 'Хар';

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900" data-testid="text-board-title">
            Шатрын Самбар
          </h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
              data-testid="button-reset-board"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Дахин эхлэх
            </Button>
          </div>
        </div>

        {/* Chess Board */}
        <div className="chess-board-container">
          <div 
            className="grid grid-cols-8 border-2 border-gray-300 rounded-lg overflow-hidden mx-auto"
            style={{ width: '400px', height: '400px' }}
            data-testid="chess-board"
          >
            {board.map((row, rowIndex) => 
              row.map((piece, colIndex) => {
                const isLight = (rowIndex + colIndex) % 2 === 0;
                const square = String.fromCharCode(97 + colIndex) + (8 - rowIndex);
                const isSelected = selectedSquare === square;
                
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      aspect-square flex items-center justify-center text-4xl cursor-pointer
                      transition-colors duration-200
                      ${isLight ? 'bg-chess-light' : 'bg-chess-dark'}
                      ${isSelected ? 'bg-chess-highlight' : ''}
                      hover:bg-chess-move
                    `}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                    data-testid={`square-${square}`}
                  >
                    {piece && pieceSymbols[piece.color + piece.type.toUpperCase()]}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Game Controls */}
        <div className="mt-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Хайлтын гүн:</span>
            <Select 
              value={aiDepth.toString()} 
              onValueChange={(value) => setAiDepth(parseInt(value))}
              data-testid="select-search-depth"
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1</SelectItem>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="7">7</SelectItem>
                <SelectItem value="10">10</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-gray-600" data-testid="text-current-player">
            {isAiThinking ? (
              <span className="text-blue-600 animate-pulse">AI сэтгэж байна...</span>
            ) : (
              <span>{currentPlayer}-ийн ээлж</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
