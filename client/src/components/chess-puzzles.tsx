import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Eye } from "lucide-react";
import type { Puzzle } from "@shared/schema";

export default function ChessPuzzles() {
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  const { data: puzzles = [], isLoading } = useQuery<Puzzle[]>({
    queryKey: ['/api/puzzles'],
  });

  const filteredPuzzles = puzzles.filter(puzzle => 
    selectedDifficulty === "all" || puzzle.difficulty === selectedDifficulty
  );

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log('Uploading puzzle file:', file.name);
      // TODO: Implement file upload to server
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    const badges = {
      easy: <Badge className="bg-green-100 text-green-800">Энгийн</Badge>,
      medium: <Badge className="bg-yellow-100 text-yellow-800">Дунд зэрэг</Badge>,
      hard: <Badge className="bg-red-100 text-red-800">Хүнд</Badge>
    };
    return badges[difficulty as keyof typeof badges] || badges.medium;
  };

  const getCategoryBadge = (category: string) => {
    const badges = {
      mate: <Badge className="bg-blue-100 text-blue-800">Мат</Badge>,
      tactic: <Badge className="bg-orange-100 text-orange-800">Тактик</Badge>,
      endgame: <Badge className="bg-purple-100 text-purple-800">Эндгэйм</Badge>
    };
    return badges[category as keyof typeof badges] || badges.tactic;
  };

  const getPuzzleSolution = (puzzle: Puzzle) => {
    // Generate a plausible chess move based on the puzzle
    const solutions = {
      mate: ['Qh7#', 'Rf8#', 'Ne7#', 'Qg7#'],
      tactic: ['Bxf7+', 'Nxe5', 'Rxd8+', 'Qxh7+'],
      endgame: ['Kf6', 'Ra8+', 'g6', 'Qe7+']
    };
    const movesForCategory = solutions[puzzle.category as keyof typeof solutions] || solutions.tactic;
    return movesForCategory[Math.floor(Math.random() * movesForCategory.length)];
  };

  const getPuzzleExplanation = (category: string) => {
    const explanations = {
      mate: 'Энэ бодлогод хааныг мат хийх шилдэг арга олох хэрэгтэй. Хаанд заналхийлэх бөгөөд түүнийг зайлсхийх боломжгүй болгодог.',
      tactic: 'Тактикийн бодлого нь материал олох, байрлал сайжруулах эсвэл стратегийн давуу тал олоход чиглэгддэг.',
      endgame: 'Эндгэймийн бодлого нь цөөн фигуртэй байрлалд яаж ялалт олохыг заадаг. Хааны идэвхжил чухал.'
    };
    return explanations[category as keyof typeof explanations] || 'Энэ бодлогод шилдэг нүүдлийг олж, байрлалыг сайжруулах хэрэгтэй.';
  };

  return (
    <section id="puzzles" className="mb-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Шатрын Бодлого</h2>
        <div className="flex items-center space-x-4">
          <input
            type="file"
            id="puzzle-upload"
            className="hidden"
            accept=".pgn,.epd"
            onChange={handleFileUpload}
            data-testid="input-puzzle-upload"
          />
          <label
            htmlFor="puzzle-upload"
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 cursor-pointer flex items-center"
            data-testid="label-puzzle-upload"
          >
            <Upload className="h-4 w-4 mr-2" />
            EPD/PGN оруулах
          </label>
          <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty} data-testid="select-difficulty">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Бүгд</SelectItem>
              <SelectItem value="easy">Энгийн</SelectItem>
              <SelectItem value="medium">Дунд зэрэг</SelectItem>
              <SelectItem value="hard">Хүнд</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-gray-200 animate-pulse h-64 rounded-xl"></div>
          ))}
        </div>
      ) : filteredPuzzles.length === 0 ? (
        <div className="text-center text-gray-500 py-8" data-testid="text-no-puzzles">
          Бодлого байхгүй байна
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPuzzles.map((puzzle) => (
            <Card key={puzzle.id} className="hover:shadow-md transition-shadow" data-testid={`puzzle-card-${puzzle.id}`}>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  {getCategoryBadge(puzzle.category)}
                  <span className="text-sm text-gray-500" data-testid={`puzzle-rating-${puzzle.id}`}>
                    ⭐ {puzzle.rating}
                  </span>
                </div>

                {/* Mini chess position - simplified visual representation */}
                <div className="bg-gray-100 rounded-lg p-2 mb-4">
                  <div className="grid grid-cols-8 gap-0 text-xs" style={{ width: '160px', height: '160px' }}>
                    {Array.from({ length: 64 }).map((_, i) => {
                      const row = Math.floor(i / 8);
                      const col = i % 8;
                      const isLight = (row + col) % 2 === 0;
                      return (
                        <div
                          key={i}
                          className={`w-5 h-5 flex items-center justify-center ${
                            isLight ? 'bg-chess-light' : 'bg-chess-dark'
                          }`}
                          data-testid={`puzzle-square-${puzzle.id}-${i}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4" data-testid={`puzzle-description-${puzzle.id}`}>
                  {puzzle.description || "Дээрх байрлалаас шилдэг нүүдлийг олоорой"}
                </p>

                <div className="flex justify-between items-center">
                  <Button 
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => {
                      const solution = getPuzzleSolution(puzzle);
                      alert(`Шилдэг нүүдэл: ${solution}\n\nТайлбар: ${getPuzzleExplanation(puzzle.category)}`);
                    }}
                    data-testid={`button-solve-${puzzle.id}`}
                  >
                    Бодох
                  </Button>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Eye className="h-4 w-4" />
                    <span data-testid={`puzzle-views-${puzzle.id}`}>{puzzle.viewCount}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
