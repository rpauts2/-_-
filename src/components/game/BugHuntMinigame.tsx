
"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { Bug } from "lucide-react";

interface BugHuntMinigameProps {
  onGameEnd: (score: number) => void;
}

const GAME_DURATION_MS = 20000;
const GRID_SIZE = 4;
const BUG_LIFETIME_MS = 1200;
const BUG_SPAWN_INTERVAL_MS = 500;

export default function BugHuntMinigame({ onGameEnd }: BugHuntMinigameProps) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_MS);
  const [bugs, setBugs] = useState<Map<number, NodeJS.Timeout>>(new Map());
  const [isRunning, setIsRunning] = useState(false);

  const gameInterval = useRef<NodeJS.Timeout | null>(null);
  const spawnInterval = useRef<NodeJS.Timeout | null>(null);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION_MS);
    setBugs(new Map());
    setIsRunning(true);

    gameInterval.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 100) {
          endGame(score);
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    spawnInterval.current = setInterval(spawnBug, BUG_SPAWN_INTERVAL_MS);
  };

  const endGame = (finalScore: number) => {
    if (!isRunning) return;
    setIsRunning(false);
    if (gameInterval.current) clearInterval(gameInterval.current);
    if (spawnInterval.current) clearInterval(spawnInterval.current);
    bugs.forEach(timeout => clearTimeout(timeout));
    setBugs(new Map());
    setTimeout(() => onGameEnd(finalScore), 1500);
  };

  const spawnBug = () => {
    setBugs((prevBugs) => {
      if (prevBugs.size >= (GRID_SIZE * GRID_SIZE) / 2) return prevBugs;

      let bugIndex;
      do {
        bugIndex = Math.floor(Math.random() * GRID_SIZE * GRID_SIZE);
      } while (prevBugs.has(bugIndex));

      const newBugs = new Map(prevBugs);
      const timeout = setTimeout(() => {
        removeBug(bugIndex);
      }, BUG_LIFETIME_MS);
      newBugs.set(bugIndex, timeout);
      return newBugs;
    });
  };

  const removeBug = (index: number, clicked = false) => {
    setBugs((prevBugs) => {
      const newBugs = new Map(prevBugs);
      if (newBugs.has(index)) {
        clearTimeout(newBugs.get(index)!);
        newBugs.delete(index);
        if (clicked) {
          setScore((s) => s + 1);
        }
      }
      return newBugs;
    });
  };

  const handleBugClick = (index: number) => {
    if (!isRunning || !bugs.has(index)) return;
    removeBug(index, true);
  };

  useEffect(() => {
    startGame();
    return () => {
      if (gameInterval.current) clearInterval(gameInterval.current);
      if (spawnInterval.current) clearInterval(spawnInterval.current);
      bugs.forEach(timeout => clearTimeout(timeout));
    };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const isGameOver = !isRunning && timeLeft <= 0;

  return (
    <div className="bg-[#1e1e1e] text-[#d4d4d4] p-6 rounded-lg font-mono border border-gray-700">
      <div className="flex justify-between items-center mb-4 text-lg">
        <h3>
          <span className="text-gray-500">{"//"} Багов найдено:</span>
          <span className="text-green-400 ml-2">{score}</span>
        </h3>
         <h3>
          <span className="text-gray-500">{"//"} Время:</span>
          <span className="text-yellow-400 ml-2">{(timeLeft / 1000).toFixed(1)}с</span>
        </h3>
      </div>
      
      <div className="grid grid-cols-4 gap-2 my-6">
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
          <div
            key={i}
            onClick={() => handleBugClick(i)}
            className={cn(
              "h-16 w-16 md:h-20 md:w-20 rounded-md flex items-center justify-center cursor-pointer transition-all",
              "bg-gray-700 hover:bg-gray-600"
            )}
          >
            {bugs.has(i) && (
              <Bug className="h-10 w-10 text-red-500 animate-pulse" />
            )}
          </div>
        ))}
      </div>

       {isGameOver && (
        <div className="text-center mt-4 text-2xl font-bold text-green-400 animate-pulse">
          ТЕСТИРОВАНИЕ ЗАВЕРШЕНО!
        </div>
      )}
    </div>
  );
}
