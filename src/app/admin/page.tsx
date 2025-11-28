'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from '../mobile-full/store';
import Link from 'next/link';

export default function AdminPage() {
  const [mounted, setMounted] = useState(false);
  const { gameState, setGameState, reset, nextDay } = useGameStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const addMoney = (amount: number) => {
    setGameState({ money: gameState.money + amount });
  };

  const addDay = (days: number) => {
    for (let i = 0; i < days; i++) nextDay();
  };

  const addSkillXP = (skill: 'dexterity' | 'charisma' | 'intelligence', xp: number) => {
    const skillState = gameState[skill];
    setGameState({
      [skill]: { ...skillState, xp: skillState.xp + xp }
    });
  };

  const unlockFeature = (feature: string) => {
    const updates: any = {};
    switch (feature) {
      case 'vasya':
        updates.vasyaEventTriggered = true;
        updates.vasyaRelationship = 100;
        break;
      case 'colleague':
        updates.colleagueEventTriggered = true;
        updates.colleagueRelationship = 100;
        break;
      case 'dark_business':
        updates.hasDarkBusiness = true;
        updates.hasITBusiness = true;
        break;
      case 'job':
        updates.hasJob = true;
        updates.dailySalary = 500;
        break;
      case 'business':
        updates.money = gameState.money + 100000;
        break;
    }
    setGameState(updates);
  };

  const maxStats = () => {
    setGameState({
      health: 100,
      hunger: 0,
      hygiene: 100,
      motivation: 100,
      dexterity: { level: 10, xp: 0, xpToNextLevel: 0 },
      charisma: { level: 10, xp: 0, xpToNextLevel: 0 },
      intelligence: { level: 10, xp: 0, xpToNextLevel: 0 },
    });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-4xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-yellow-500">
            ⚙️ АДМИН ПАНЕЛЬ
          </h1>
          <Link href="/" className="text-sm text-blue-400 hover:text-blue-300">
            ← Вернуться в игру
          </Link>
        </div>

        {/* Текущее состояние */}
        <div className="grid grid-cols-2 gap-3 mb-6 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
          <div>День: <span className="font-bold text-yellow-300">{gameState.day}</span></div>
          <div>Деньги: <span className="font-bold text-green-300">${Math.round(gameState.money)}</span></div>
          <div>Здоровье: <span className="font-bold text-red-300">{Math.round(gameState.health)}</span></div>
          <div>Мотивация: <span className="font-bold text-purple-300">{Math.round(gameState.motivation)}</span></div>
          <div>Dex: <span className="font-bold text-blue-300">Lvl {gameState.dexterity.level}</span></div>
          <div>Chr: <span className="font-bold text-pink-300">Lvl {gameState.charisma.level}</span></div>
          <div>Int: <span className="font-bold text-cyan-300">Lvl {gameState.intelligence.level}</span></div>
          <div>Работа: <span className="font-bold">{gameState.hasJob ? '✅' : '❌'}</span></div>
        </div>

        {/* БЫСТРЫЕ ДЕЙСТВИЯ */}
        <div className="bg-gradient-to-r from-green-900/30 to-green-900/50 border border-green-700 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-bold mb-3 text-green-300">💰 ДЕНЬГИ</h2>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => addMoney(100)} className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-bold">+$100</button>
            <button onClick={() => addMoney(500)} className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-bold">+$500</button>
            <button onClick={() => addMoney(1000)} className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-bold">+$1K</button>
            <button onClick={() => addMoney(10000)} className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-bold">+$10K</button>
            <button onClick={() => addMoney(100000)} className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-bold">+$100K</button>
            <button onClick={() => addMoney(1000000)} className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-bold">+$1M</button>
          </div>
        </div>

        {/* ДНИ */}
        <div className="bg-gradient-to-r from-yellow-900/30 to-yellow-900/50 border border-yellow-700 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-bold mb-3 text-yellow-300">📅 ДНИ</h2>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => addDay(1)} className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-bold">+1 день</button>
            <button onClick={() => addDay(5)} className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-bold">+5 дней</button>
            <button onClick={() => addDay(10)} className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-bold">+10 дней</button>
            <button onClick={() => setGameState({ day: 90 })} className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-bold">До концовки (День 90)</button>
          </div>
        </div>

        {/* НАВЫКИ */}
        <div className="bg-gradient-to-r from-blue-900/30 to-blue-900/50 border border-blue-700 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-bold mb-3 text-blue-300">🎯 НАВЫКИ</h2>
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => addSkillXP('dexterity', 100)} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-bold">Dex +100 XP</button>
              <button onClick={() => addSkillXP('charisma', 100)} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-bold">Chr +100 XP</button>
              <button onClick={() => addSkillXP('intelligence', 100)} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-bold">Int +100 XP</button>
            </div>
            <button onClick={maxStats} className="w-full px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded text-sm font-bold">Максимум все навыки (Lvl 10)</button>
          </div>
        </div>

        {/* РАЗБЛОКИРОВКИ */}
        <div className="bg-gradient-to-r from-red-900/30 to-red-900/50 border border-red-700 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-bold mb-3 text-red-300">🔓 РАЗБЛОКИРОВКИ</h2>
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => unlockFeature('vasya')} className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-bold">Встреча с Васькой</button>
              <button onClick={() => unlockFeature('colleague')} className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-bold">Встреча с Коллегой</button>
              <button onClick={() => unlockFeature('dark_business')} className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-bold">Теневой бизнес</button>
              <button onClick={() => unlockFeature('job')} className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-bold">Работа</button>
              <button onClick={() => unlockFeature('business')} className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-bold">$100K для бизнеса</button>
            </div>
          </div>
        </div>

        {/* ОПАСНО */}
        <div className="bg-gradient-to-r from-orange-900/30 to-orange-900/50 border border-orange-700 rounded-lg p-4">
          <h2 className="text-lg font-bold mb-3 text-orange-300">⚠️ ОПАСНО</h2>
          <button 
            onClick={() => { reset(); alert('Игра сброшена!'); }}
            className="w-full px-4 py-3 bg-orange-600 hover:bg-orange-700 rounded font-bold text-white"
          >
            🗑️ Сбросить ВСЮ ИГРУ
          </button>
        </div>
      </div>
    </div>
  );
}
