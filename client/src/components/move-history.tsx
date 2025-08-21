import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface MoveHistoryProps {
  pgn: string;
  onExportPGN: () => void;
}

export default function MoveHistory({ pgn, onExportPGN }: MoveHistoryProps) {
  const parsePGN = (pgn: string) => {
    const moves = pgn.split(' ').filter(move => 
      !move.includes('[') && 
      !move.includes(']') && 
      !move.match(/^\d+\./) &&
      move.trim() !== ''
    );
    return moves;
  };

  const moves = parsePGN(pgn);

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900" data-testid="text-move-history-title">
            Нүүдлийн Түүх
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onExportPGN}
            className="text-blue-600 hover:text-blue-700"
            data-testid="button-export-pgn"
          >
            <Download className="h-4 w-4 mr-1" />
            PGN татах
          </Button>
        </div>
        <div className="max-h-48 overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 text-sm font-chess">
            {moves.length === 0 ? (
              <div className="col-span-2 text-center text-gray-500 py-4" data-testid="text-no-moves">
                Нүүдэл байхгүй
              </div>
            ) : (
              moves.map((move, index) => (
                <div key={index} className="flex" data-testid={`move-${index}`}>
                  {index % 2 === 0 && (
                    <span className="text-gray-500 w-8">{Math.floor(index / 2) + 1}.</span>
                  )}
                  <span className="text-gray-900">{move}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
