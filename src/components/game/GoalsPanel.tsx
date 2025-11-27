"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/contexts/GameContext";
import { goals } from "@/lib/game-data";
import { Button } from "../ui/button";

export default function GoalsPanel() {
  const { state } = useGame();

  return (
    <div className="w-full max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-6">ЦЕЛИ</h2>
        <div className="space-y-6">
            {goals.map((goal) => {
            const progress = goal.getProgress(state);
            const progressPercentage = (progress.value / progress.max) * 100;
            const isAchieved = goal.isAchieved(state);
            return (
                <div key={goal.id} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">{goal.title}</span>
                        <span className="text-muted-foreground">{progress.text}</span>
                    </div>
                    <Progress value={isAchieved ? 100 : progressPercentage} className="h-2" indicatorClassName={isAchieved ? "bg-green-500" : "bg-primary"} />
                    <p className="text-xs text-muted-foreground">{goal.description}</p>
                    <hr className="mt-4" />
                </div>
            );
            })}
        </div>
    </div>
  );
}
