import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Game } from "@shared/schema";

export default function GameHistorySection() {
  const { data: games = [], isLoading } = useQuery<Game[]>({
    queryKey: ['/api/games/history'],
  });

  const getResultBadge = (result: string | null) => {
    switch (result) {
      case '1-0':
        return <Badge className="bg-green-100 text-green-800">Ялалт</Badge>;
      case '0-1':
        return <Badge className="bg-red-100 text-red-800">Хожигдол</Badge>;
      case '1/2-1/2':
        return <Badge className="bg-gray-100 text-gray-800">Тэнцээ</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800">Тоглоолжоо</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('mn-MN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (createdAt: string, completedAt?: string) => {
    if (!completedAt) return "Тоглоолжоо";
    
    const start = new Date(createdAt);
    const end = new Date(completedAt);
    const diff = Math.floor((end.getTime() - start.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getOpponentName = (game: Game) => {
    if (game.gameMode === 'ai-vs-human') {
      return `AI (Түвшин ${game.aiDepth})`;
    }
    return game.blackPlayer === 'User' ? game.whitePlayer : game.blackPlayer;
  };

  return (
    <section id="history" className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Тоглолтын Түүх</h2>

      <Card className="shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Сүүлийн тоглолтууд</h3>
            <Button 
              variant="ghost" 
              className="text-blue-600 hover:text-blue-700 font-medium"
              data-testid="button-view-all-history"
            >
              Бүгдийг харах →
            </Button>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="px-6 py-4 animate-pulse">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gray-200 h-6 w-16 rounded"></div>
                    <div className="space-y-1">
                      <div className="bg-gray-200 h-4 w-24 rounded"></div>
                      <div className="bg-gray-200 h-3 w-32 rounded"></div>
                    </div>
                  </div>
                  <div className="bg-gray-200 h-8 w-16 rounded"></div>
                </div>
              </div>
            ))
          ) : games.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500" data-testid="text-no-game-history">
              Тоглолтын түүх байхгүй байна
            </div>
          ) : (
            games.slice(0, 5).map((game) => (
              <div 
                key={game.id} 
                className="px-6 py-4 hover:bg-gray-50 transition-colors"
                data-testid={`game-history-${game.id}`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div data-testid={`game-result-${game.id}`}>
                      {getResultBadge(game.result)}
                    </div>
                    <div className="text-sm">
                      <div className="text-gray-900 font-medium" data-testid={`game-opponent-${game.id}`}>
                        {getOpponentName(game)}
                      </div>
                      <div className="text-gray-500" data-testid={`game-date-${game.id}`}>
                        {formatDate(game.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-600" data-testid={`game-duration-${game.id}`}>
                      {formatDuration(game.createdAt, game.completedAt || undefined)}
                    </div>
                    <div className="text-sm text-gray-600" data-testid={`game-moves-${game.id}`}>
                      {game.moveCount} нүүдэл
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-blue-600 hover:text-blue-700"
                      data-testid={`button-view-game-${game.id}`}
                    >
                      Харах
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </section>
  );
}
