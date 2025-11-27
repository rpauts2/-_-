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

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-hidden">
      {!started ? (
        <MainMenu onStart={() => setStarted(true)} />
      ) : (
        <GameUI onQuit={() => { setStarted(false); reset(); }} />
      )}
    </div>
  );
}
