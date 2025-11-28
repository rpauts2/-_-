'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from './store';
import MainMenu from './components/MainMenu';
import GameUI from './components/GameUI';

export default function MobileFullGame() {
  const [started, setStarted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { reset } = useGameStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleStart = () => {
    console.log('[MENU] Нажата кнопка Start!');
    setStarted(true);
  };

  const handleQuit = () => {
    console.log('[GAME] Нажата кнопка Quit!');
    setStarted(false);
    reset();
  };

  if (!mounted) return null;

  console.log('[PAGE] Рендер. started:', started, 'mounted:', mounted);

  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-hidden">
      {!started ? (
        <MainMenu onStart={handleStart} />
      ) : (
        <GameUI onQuit={handleQuit} />
      )}
    </div>
  );
}
