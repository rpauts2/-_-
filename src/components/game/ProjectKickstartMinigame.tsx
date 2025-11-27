
"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { cn } from "@/lib/utils";
import { useGame } from "@/contexts/GameContext";

interface ProjectKickstartMinigameProps {
  onGameEnd: (success: boolean) => void;
}

const GOAL = 100;
const MAX_MOTIVATION = 100;
const DECAY_RATE_PER_SECOND = 8;
const CLICK_REFILL_AMOUNT = 5;
const GAME_LOOP_INTERVAL_MS = 100;

export default function ProjectKickstartMinigame({ onGameEnd }: ProjectKickstartMinigameProps) {
  const [linesOfCode, setLinesOfCode] = useState(0);
  const [motivation, setMotivation] = useState(MAX_MOTIVATION);
  const [isRunning, setIsRunning] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const gameInterval = useRef<NodeJS.Timeout | null>(null);

  const decayAmount = (DECAY_RATE_PER_SECOND * GAME_LOOP_INTERVAL_MS) / 1000;

  const startGame = () => {
    setLinesOfCode(0);
    setMotivation(MAX_MOTIVATION);
    setIsGameOver(false);
    setIsRunning(true);

    if (gameInterval.current) {
      clearInterval(gameInterval.current);
    }

    gameInterval.current = setInterval(gameLoop, GAME_LOOP_INTERVAL_MS);
  };

  const stopGame = (success: boolean) => {
    setIsRunning(false);
    setIsGameOver(true);
    if (gameInterval.current) {
      clearInterval(gameInterval.current);
    }
    setTimeout(() => onGameEnd(success), 1500); 
  };
  
  const gameLoop = () => {
    setLinesOfCode(prevLines => {
      if (prevLines >= GOAL) {
        stopGame(true);
        return GOAL;
      }
      return prevLines;
    });

    setMotivation((prevMotivation) => {
      const newMotivation = prevMotivation - decayAmount;
      if (newMotivation <= 0) {
        stopGame(false);
        return 0;
      }
      return newMotivation;
    });
  };

  const writeCode = () => {
    if (!isRunning || isGameOver) return;
    setLinesOfCode((prev) => prev + 1);
    setMotivation((prev) => Math.min(MAX_MOTIVATION, prev + CLICK_REFILL_AMOUNT));
  };
  
  useEffect(() => {
    // Automatically start the game when the component mounts
    startGame();

    return () => {
      if (gameInterval.current) {
        clearInterval(gameInterval.current);
      }
    };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getMotivationColor = () => {
    const percentage = (motivation / MAX_MOTIVATION) * 100;
    if (percentage > 60) return "bg-green-500";
    if (percentage > 30) return "bg-yellow-500";
    return "bg-red-500";
  };
  
  const isGameWon = isGameOver && linesOfCode >= GOAL;

  return (
    <div
      className={cn(
        "bg-[#1e1e1e] text-[#d4d4d4] p-6 rounded-lg font-mono border border-gray-700",
        isGameOver && !isGameWon && "animate-shake"
      )}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg">
          <span className="text-gray-500">{"//"} Структура проекта:</span>
        </h3>
        <span className="text-green-400 ml-2">{linesOfCode} / {GOAL}</span>
      </div>
      <Progress
            value={(linesOfCode / GOAL) * 100}
            indicatorClassName="bg-cyan-400"
            className="h-2 bg-gray-700 mb-6"
        />


      <div className="space-y-2 mb-6">
        <label className="text-sm text-gray-400">Начальная Мотивация:</label>
        <div className="flex items-center gap-4">
          <Progress
            value={(motivation / MAX_MOTIVATION) * 100}
            indicatorClassName={getMotivationColor()}
            className="h-4 bg-gray-700"
          />
          <span className="font-bold w-16 text-right">{Math.floor((motivation / MAX_MOTIVATION) * 100)}%</span>
        </div>
      </div>

      <Button
        className="w-full h-20 text-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
        onClick={writeCode}
        disabled={!isRunning || isGameOver}
      >
        Написать Код();
      </Button>

      {isGameOver && (
        <div className={cn(
            "text-center mt-4 text-2xl font-bold animate-pulse",
            isGameWon ? "text-green-400" : "text-red-500"
            )}>
          {isGameWon ? "ПРОЕКТ ЗАПУЩЕН!" : "ВЫГОРАНИЕ!"}
        </div>
      )}
      <style jsx>{`
        @keyframes shake {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(3px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(3px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(1px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .animate-shake {
          animation: shake 0.5s;
          animation-iteration-count: infinite;
        }
      `}</style>
    </div>
  );
}
