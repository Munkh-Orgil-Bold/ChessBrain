import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Users, ServerCog } from "lucide-react";

interface GameModeSelectorProps {
  onGameStart: (mode: string) => void;
}

export default function GameModeSelector({ onGameStart }: GameModeSelectorProps) {
  const gameModes = [
    {
      id: "ai-vs-human",
      title: "AI vs Хүн",
      description: "Хиймэл оюун ухаантай тоглох",
      icon: Bot,
      color: "blue",
      buttonText: "Эхлэх",
    },
    {
      id: "human-vs-human",
      title: "Хүн vs Хүн",
      description: "Найзтайгаа тоглох",
      icon: Users,
      color: "green",
      buttonText: "Эхлэх",
    },
    {
      id: "ai-vs-ai",
      title: "AI vs AI",
      description: "AI-уудын тоглолтыг үзэх",
      icon: ServerCog,
      color: "purple",
      buttonText: "Эхлэх",
    },
  ];

  return (
    <section id="game-modes" className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Тоглоомын Төрөл</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {gameModes.map((mode) => {
          const Icon = mode.icon;
          return (
            <Card
              key={mode.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              data-testid={`game-mode-${mode.id}`}
            >
              <CardContent className="p-6">
                <div className="text-center">
                  <div className={`${
                    mode.color === 'blue' ? 'bg-blue-100' :
                    mode.color === 'green' ? 'bg-green-100' :
                    'bg-purple-100'
                  } w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <Icon className={`h-8 w-8 ${
                      mode.color === 'blue' ? 'text-blue-600' :
                      mode.color === 'green' ? 'text-green-600' :
                      'text-purple-600'
                    }`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{mode.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{mode.description}</p>
                  <Button
                    onClick={() => onGameStart(mode.id)}
                    className={`${
                      mode.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700' :
                      mode.color === 'green' ? 'bg-green-600 hover:bg-green-700' :
                      'bg-purple-600 hover:bg-purple-700'
                    } text-white`}
                    data-testid={`button-start-${mode.id}`}
                  >
                    {mode.buttonText}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
