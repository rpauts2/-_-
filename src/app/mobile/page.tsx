'use client';

import { useState } from 'react';

export default function MobileGame() {
  const [gameStarted, setGameStarted] = useState(false);
  const [day, setDay] = useState(1);
  const [stats, setStats] = useState({
    health: 50,
    hygiene: 40,
    motivation: 50,
    money: 0,
  });
  const [log, setLog] = useState<string[]>(['Начало игры! Ты проснулся на улице с пустыми карманами...']);

  const performAction = (action: { label: string; effect: Record<string, number> }) => {
    const newStats = { ...stats };
    Object.entries(action.effect).forEach(([key, value]) => {
      if (key in newStats) {
        newStats[key as keyof typeof newStats] = Math.max(0, Math.min(100, newStats[key as keyof typeof newStats] + value));
      }
    });
    setStats(newStats);
    setLog([...log, `📍 ${action.label}`]);
  };

  const nextDay = () => {
    setDay(day + 1);
    setStats({
      ...stats,
      health: Math.max(0, Math.min(100, stats.health - 5)),
      hygiene: Math.max(0, Math.min(100, stats.hygiene - 3)),
    });
    setLog([...log, `---  День ${day + 1}  ---`]);
  };

  if (!gameStarted) {
    return (
      <div className="mobile-menu">
        <div className="menu-content">
          <h1 className="text-4xl font-bold mb-2">🏚️ Бомж Симулятор</h1>
          <p className="text-xl text-gray-400 mb-6">От нищеты к успеху</p>
          
          <div className="bg-white/5 p-5 rounded-lg mb-8">
            <p className="text-gray-300 leading-relaxed">
              Симуляция выживания на улице, где ты начинаешь с нуля и пытаешься стать успешным бизнесменом.
            </p>
          </div>

          <button 
            onClick={() => setGameStarted(true)}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold py-4 px-6 rounded-lg mb-8 hover:from-blue-600 hover:to-blue-800 transition"
          >
            Начать игру
          </button>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/5 p-4 rounded-lg text-center">
              <span className="text-2xl block mb-2">💪</span>
              <p className="text-xs text-gray-400">Развивай навыки</p>
            </div>
            <div className="bg-white/5 p-4 rounded-lg text-center">
              <span className="text-2xl block mb-2">💰</span>
              <p className="text-xs text-gray-400">Зарабатывай деньги</p>
            </div>
            <div className="bg-white/5 p-4 rounded-lg text-center">
              <span className="text-2xl block mb-2">🎯</span>
              <p className="text-xs text-gray-400">Достигай целей</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-game">
      <div className="game-header">
        <h1 className="text-2xl font-bold">День {day}</h1>
        <button 
          onClick={() => setGameStarted(false)}
          className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700"
        >
          Выход
        </button>
      </div>

      <div className="game-stats">
        <div className="stat-bar">
          <div className="flex items-center gap-2 w-24">
            <span className="text-xl">❤️</span>
            <span className="text-sm">Здоровье</span>
          </div>
          <div className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-full transition-all"
              style={{ width: `${stats.health}%` }}
            />
          </div>
          <span className="w-12 text-right text-xs text-gray-400">{Math.round(stats.health)}</span>
        </div>

        <div className="stat-bar">
          <div className="flex items-center gap-2 w-24">
            <span className="text-xl">🚿</span>
            <span className="text-sm">Гигиена</span>
          </div>
          <div className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-full transition-all"
              style={{ width: `${stats.hygiene}%` }}
            />
          </div>
          <span className="w-12 text-right text-xs text-gray-400">{Math.round(stats.hygiene)}</span>
        </div>

        <div className="stat-bar">
          <div className="flex items-center gap-2 w-24">
            <span className="text-xl">🧠</span>
            <span className="text-sm">Психика</span>
          </div>
          <div className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-full transition-all"
              style={{ width: `${stats.motivation}%` }}
            />
          </div>
          <span className="w-12 text-right text-xs text-gray-400">{Math.round(stats.motivation)}</span>
        </div>

        <div className="mt-4 p-3 bg-gray-800 rounded text-center font-bold text-lg">
          💰 {Math.round(stats.money)} ₽
        </div>
      </div>

      <div className="game-log">
        {log.map((entry, idx) => (
          <div key={idx} className="log-entry">
            {entry}
          </div>
        ))}
      </div>

      <div className="game-actions">
        <div className="grid grid-cols-2 gap-2 mb-3">
          <button 
            onClick={() => performAction({ label: '🍱 Найти еду', effect: { health: 10, money: -2 } })}
            className="p-3 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition"
          >
            🍱 Найти еду
          </button>
          <button 
            onClick={() => performAction({ label: '💼 Поработать', effect: { health: -10, money: 50 } })}
            className="p-3 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition"
          >
            💼 Работа
          </button>
          <button 
            onClick={() => performAction({ label: '😴 Отдохнуть', effect: { health: 15, motivation: 10 } })}
            className="p-3 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition"
          >
            😴 Отдых
          </button>
          <button 
            onClick={() => performAction({ label: '🚿 Помыться', effect: { hygiene: 20, money: -5 } })}
            className="p-3 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition"
          >
            🚿 Мыться
          </button>
          <button 
            onClick={() => performAction({ label: '🎮 Развлечься', effect: { motivation: 15, money: -10 } })}
            className="p-3 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition"
          >
            🎮 Досуг
          </button>
          <button 
            onClick={() => performAction({ label: '🌙 Спать', effect: { health: 25, hygiene: -5 } })}
            className="p-3 bg-gray-800 text-white rounded text-sm hover:bg-gray-700 transition"
          >
            🌙 Спать
          </button>
        </div>

        <button 
          onClick={nextDay}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold py-3 rounded hover:from-blue-600 hover:to-blue-800 transition"
        >
          ➡️ Следующий день
        </button>
      </div>

      <style jsx>{`
        .mobile-menu {
          min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4;
        }

        .menu-content {
          max-w-sm w-full;
        }

        .mobile-game {
          min-h-screen bg-gray-900 flex flex-col;
          font-family: system-ui, -apple-system, sans-serif;
        }

        .game-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: rgba(0,0,0,0.3);
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .game-stats {
          padding: 1rem;
          background: rgba(0,0,0,0.2);
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .stat-bar {
          display: grid;
          grid-template-columns: 100px 1fr 50px;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }

        .game-log {
          flex: 1;
          overflow-y: auto;
          padding: 1rem;
          background: rgba(0,0,0,0.1);
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .log-entry {
          margin-bottom: 0.75rem;
          padding: 0.5rem;
          background: rgba(255,255,255,0.05);
          border-left: 3px solid #3b82f6;
          border-radius: 0.25rem;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .game-actions {
          padding: 1rem;
          background: rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
