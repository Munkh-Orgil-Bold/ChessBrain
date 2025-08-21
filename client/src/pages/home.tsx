import Header from "@/components/header";
import Footer from "@/components/footer";
import GameModeSelector from "@/components/game-mode-selector";
import ChessBoard from "@/components/chess-board";
import MoveHistory from "@/components/move-history";
import GameAnalysis from "@/components/game-analysis";
import GameStatus from "@/components/game-status";
import ChessPuzzles from "@/components/chess-puzzles";
import LearningSection from "@/components/learning-section";
import GameHistorySection from "@/components/game-history-section";
import { useChessGame } from "@/hooks/use-chess-game";

export default function Home() {
  const {
    game,
    currentGame,
    isGameActive,
    startNewGame,
    makeMove,
    resetGame,
    exportPGN,
    aiDepth,
    setAiDepth,
    isAiThinking,
  } = useChessGame();

  return (
    <div className="bg-gray-50 min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Game Mode Selection */}
        <div id="game-modes">
          <GameModeSelector onGameStart={startNewGame} />
        </div>

        {/* Chess Game Interface */}
        {isGameActive && (
          <div className="grid lg:grid-cols-4 gap-8 mb-8">
            {/* Chess Board Section */}
            <div className="lg:col-span-2">
              <ChessBoard
                game={game}
                currentGame={currentGame}
                onMove={makeMove}
                onReset={resetGame}
                aiDepth={aiDepth}
                setAiDepth={setAiDepth}
                isAiThinking={isAiThinking}
                data-testid="chess-board-container"
              />
            </div>

            {/* Game Info Sidebar */}
            <div className="lg:col-span-2 space-y-6">
              <MoveHistory 
                pgn={currentGame?.pgn || ""} 
                onExportPGN={exportPGN}
                data-testid="move-history-panel"
              />
              <GameAnalysis 
                currentGame={currentGame}
                data-testid="game-analysis-panel"
              />
              <GameStatus 
                currentGame={currentGame}
                data-testid="game-status-panel"
              />
            </div>
          </div>
        )}

        {/* Chess Puzzles Section */}
        <ChessPuzzles data-testid="chess-puzzles-section" />

        {/* Learning Section */}
        <LearningSection data-testid="learning-section" />

        {/* Game History */}
        <GameHistorySection data-testid="game-history-section" />
      </main>
      <Footer />
    </div>
  );
}
