import { Chess } from "chess.js";

// Simple evaluation function for chess positions
function evaluatePosition(chess: Chess): number {
  const pieceValues: { [key: string]: number } = {
    'p': 1, 'n': 3, 'b': 3, 'r': 5, 'q': 9, 'k': 0
  };

  let evaluation = 0;
  const board = chess.board();

  // Material evaluation
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece) {
        const value = pieceValues[piece.type];
        evaluation += piece.color === 'w' ? value : -value;
      }
    }
  }

  // Game over conditions
  if (chess.isGameOver()) {
    if (chess.isCheckmate()) {
      return chess.turn() === 'w' ? -1000 : 1000;
    }
    return 0; // Draw
  }

  // Small positional bonuses
  if (chess.inCheck()) {
    evaluation += chess.turn() === 'w' ? -0.5 : 0.5;
  }

  return evaluation;
}

// Minimax algorithm with alpha-beta pruning
function minimax(
  chess: Chess, 
  depth: number, 
  alpha: number, 
  beta: number, 
  maximizingPlayer: boolean
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluatePosition(chess);
  }

  const moves = chess.moves();
  
  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return minEval;
  }
}

// Get best move for AI
export function getBestMove(chess: Chess, depth: number = 3): string | null {
  const moves = chess.moves();
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestEvaluation = chess.turn() === 'w' ? -Infinity : Infinity;

  // Add some randomness for variety
  const movesToConsider = depth <= 1 ? moves.slice(0, 10) : moves;
  
  for (const move of movesToConsider) {
    chess.move(move);
    const evaluation = minimax(
      chess, 
      depth - 1, 
      -Infinity, 
      Infinity, 
      chess.turn() === 'w'
    );
    chess.undo();

    if (chess.turn() === 'w' && evaluation > bestEvaluation) {
      bestEvaluation = evaluation;
      bestMove = move;
    } else if (chess.turn() === 'b' && evaluation < bestEvaluation) {
      bestEvaluation = evaluation;
      bestMove = move;
    }
  }

  // Add slight randomness to equal moves
  if (depth <= 2) {
    const equalMoves = [];
    for (const move of movesToConsider) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, -Infinity, Infinity, chess.turn() === 'w');
      chess.undo();
      
      if (Math.abs(evaluation - bestEvaluation) < 0.1) {
        equalMoves.push(move);
      }
    }
    
    if (equalMoves.length > 1) {
      bestMove = equalMoves[Math.floor(Math.random() * equalMoves.length)];
    }
  }

  return bestMove;
}

// Get a random legal move (for very easy difficulty)
export function getRandomMove(chess: Chess): string | null {
  const moves = chess.moves();
  if (moves.length === 0) return null;
  
  return moves[Math.floor(Math.random() * moves.length)];
}