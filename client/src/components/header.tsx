import { useState } from "react";
import { Sword, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Header() {
  const [activeSection, setActiveSection] = useState("game-modes");
  const { user, isAuthenticated, isLoading } = useAuth();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
      setActiveSection(sectionId);
    }
  };

  const handleLogin = () => {
    // Redirect to Replit Auth login
    window.location.href = '/api/login';
  };

  const handleLogout = () => {
    // Redirect to Replit Auth logout
    window.location.href = '/api/logout';
  };

  const getUserInitials = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center cursor-pointer" onClick={() => scrollToSection('game-modes')}>
            <Sword className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-xl font-bold text-gray-900">AI Шатар</h1>
          </div>
          <nav className="hidden md:flex space-x-8">
            <button
              onClick={() => scrollToSection('game-modes')}
              className={`pb-4 px-1 text-sm font-medium transition-colors ${
                activeSection === 'game-modes' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              data-testid="nav-game"
            >
              Тоглоом
            </button>
            <button
              onClick={() => scrollToSection('puzzles')}
              className={`pb-4 px-1 text-sm font-medium transition-colors ${
                activeSection === 'puzzles' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              data-testid="nav-puzzles"
            >
              Бодлого
            </button>
            <button
              onClick={() => scrollToSection('learn')}
              className={`pb-4 px-1 text-sm font-medium transition-colors ${
                activeSection === 'learn' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              data-testid="nav-learn"
            >
              Сургалт
            </button>
            <button
              onClick={() => scrollToSection('history')}
              className={`pb-4 px-1 text-sm font-medium transition-colors ${
                activeSection === 'history' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              data-testid="nav-analysis"
            >
              Анализ
            </button>
          </nav>
          <div className="flex items-center space-x-4">
            {isLoading ? (
              <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            ) : isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage 
                        src={user.profileImageUrl || ''} 
                        alt={user.firstName || 'User'} 
                      />
                      <AvatarFallback>{getUserInitials(user)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.firstName && user.lastName 
                          ? `${user.firstName} ${user.lastName}`
                          : user.email}
                      </p>
                      {user.email && (
                        <p className="text-xs leading-none text-gray-600">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Гарах</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={handleLogin}
                className="bg-blue-600 text-white hover:bg-blue-700" 
                data-testid="button-login"
              >
                Нэвтрэх
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
