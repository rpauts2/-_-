'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from './mobile-full/store';
import MainMenu from './mobile-full/components/MainMenu';
import GameUI from './mobile-full/components/GameUI';

export default function Home() {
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
