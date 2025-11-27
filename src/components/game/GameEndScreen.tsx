"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useGame } from "@/contexts/GameContext";
import { Skull, RotateCcw } from "lucide-react";

export default function GameEndScreen() {
  const { state, resetGame } = useGame();

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in-50 zoom-in-90 duration-500">
        <CardHeader className="items-center text-center">
          <Skull className="h-16 w-16 text-destructive" />
          <CardTitle className="text-3xl mt-4">
            Игра окончена
          </CardTitle>
          <CardDescription className="text-base pt-2">
            {state.gameoverMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-muted-foreground">Вы продержались: {state.day} дней</p>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={resetGame} size="lg">
            <RotateCcw className="mr-2 h-4 w-4" />
            Играть снова
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
