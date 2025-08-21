import { Sword } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center mb-4">
              <Sword className="h-6 w-6 text-blue-400 mr-2" />
              <span className="text-lg font-bold">AI Шатар</span>
            </div>
            <p className="text-gray-400 text-sm">
              Шатрын дэлхийд тавтай морилно уу. AI-тай тоглож, сурч, ур чадвараа дээшлүүлээрэй.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-4">Тоглоом</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-white" data-testid="link-ai-vs-human">
                  AI vs Хүн
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-human-vs-human">
                  Хүн vs Хүн
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-ai-vs-ai">
                  AI vs AI
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-4">Сургалт</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-white" data-testid="link-basic-rules">
                  Үндсэн дүрмүүд
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-tactics">
                  Тактик
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-endgame">
                  Эндгэйм
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-puzzles">
                  Бодлогууд
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-4">Тусламж</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-white" data-testid="link-guide">
                  Заавар
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-contact">
                  Холбоо барих
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white" data-testid="link-faq">
                  Асуулт хариулт
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2024 AI Шатар. Бүх эрх хуулиар хамгаалагдсан.</p>
        </div>
      </div>
    </footer>
  );
}
