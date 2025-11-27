"use client";

import { useGame } from "@/contexts/GameContext";
import GameEndScreen from "./GameEndScreen";
import RandomEventModal from "./RandomEventModal";
import ConflictModal from "./ConflictModal";
import GiftModal from "./GiftModal";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function GameUI() {
  const { state, skipJailTime, isProcessing, showGame } = useGame();
  
  if (!showGame) {
    return null;
  }
  
  if (state.inJail) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle className="text-3xl text-destructive">В ТЮРЬМЕ</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Вы находитесь в заключении.</p>
                    <p className="font-bold text-xl my-4">Осталось дней: {state.daysInJail}</p>
                    <Button onClick={skipJailTime} disabled={isProcessing}>Отбыть наказание</Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  if (state.isGameOver) {
    return <GameEndScreen />;
  }

  // The main UI is now handled by the new layout and pages system
  // This component will now only handle modals and global state screens like game over.
  return (
    <>
      <RandomEventModal />
      <ConflictModal />
      <GiftModal />
    </>
  );
}
