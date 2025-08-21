import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Game } from "@shared/schema";

interface GameStatusProps {
  currentGame: Game | null;
}

export default function GameStatus({ currentGame }: GameStatusProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Тоглоолжоо</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">Дууссан</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Түр зогссон</Badge>;
    }
  };

  const formatGameTime = (createdAt: string) => {
    const start = new Date(createdAt);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-game-status-title">
          Тоглолтын Төлөв
        </h3>
        
        {!currentGame ? (
          <div className="text-center text-gray-500 py-4" data-testid="text-no-game">
            Тоглолт эхлээгүй байна
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Статус:</span>
              <div data-testid="badge-game-status">
                {getStatusBadge(currentGame.status)}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Нүүдлийн тоо:</span>
              <span className="text-sm font-medium text-gray-900" data-testid="text-move-count">
                {currentGame.moveCount}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Тоглосон хугацаа:</span>
              <span className="text-sm font-medium text-gray-900" data-testid="text-game-time">
                {formatGameTime(currentGame.createdAt)}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
