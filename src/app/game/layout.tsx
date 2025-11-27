"use client"
import GameSidebar from "@/components/game/Sidebar";
import GameTopbar from "@/components/game/Topbar";
import { useGame } from "@/contexts/GameContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import GameUI from "@/components/game/GameUI";


export default function GameLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { showGame, hasSave, state } = useGame();
  const router = useRouter();

  useEffect(() => {
    if (!showGame && !hasSave) {
        router.replace('/');
    }
  }, [showGame, hasSave, router]);


  if (!state.name || (!showGame && !hasSave)) {
    // You can replace this with a loading spinner or some placeholder
    return (
        <div className="flex items-center justify-center min-h-screen">
            Загрузка игры...
        </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <GameSidebar />
      <main className="flex-1 flex flex-col">
          <GameTopbar />
          <div className="flex-grow p-4 md:p-6 lg:p-8 overflow-auto">
              {children}
          </div>
      </main>
      <GameUI />
    </div>
  )
}
