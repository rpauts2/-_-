'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';

const basicActions = [
  { id: 'eat', label: '🍽️ Поесть', effect: { hunger: -20, money: -10 } },
  { id: 'sleep', label: '😴 Спать', effect: { health: 20, hygiene: -5, motivation: 10 } },
  { id: 'wash', label: '🚿 Помыться', effect: { hygiene: 30, money: -5 } },
  { id: 'exercise', label: '💪 Тренировка', effect: { health: 10, motivation: 5 } },
  { id: 'relax', label: '🎮 Отдых', effect: { motivation: 15, money: -5 } },
  { id: 'work', label: '💼 Работа', effect: { health: -15, money: 50, motivation: -5 } },
  { id: 'study', label: '📚 Учиться', effect: { motivation: -10 } },
  { id: 'explore', label: '🗺️ Исследовать', effect: { motivation: 5, money: 0 } },
];

export default function ActionsPanel({ state, onNextDay }: { state: GameState; onNextDay: () => void }) {
  const { setGameState, addLog } = useGameStore();
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const executeAction = (action: typeof basicActions[0]) => {
    const newState: Partial<GameState> = {};
    Object.entries(action.effect).forEach(([key, val]) => {
      const current = state[key as keyof GameState] as number;
      newState[key as keyof GameState] = Math.max(0, Math.min(100, current + val)) as any;
    });
    
    setGameState(newState);
    addLog(action.label);
    setSelectedAction(action.id);
    setTimeout(() => setSelectedAction(null), 500);
  };

  return (
    <div className="overflow-y-auto h-full p-4 flex flex-col">
      <div className="grid grid-cols-2 gap-2 mb-4 flex-1">
        {basicActions.map(action => (
          <button
            key={action.id}
            onClick={() => executeAction(action)}
            className={`p-3 rounded-lg font-semibold text-sm transition-all ${
              selectedAction === action.id
                ? 'bg-green-600 text-white scale-95'
                : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700'
            }`}
          >
            <div className="text-lg mb-1">{action.label.split(' ')[0]}</div>
            <div className="text-xs">{action.label.split(' ').slice(1).join(' ')}</div>
          </button>
        ))}
      </div>

      <button
        onClick={() => {
          onNextDay();
          addLog('⏭️ Переход на следующий день');
        }}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 rounded-lg transition"
      >
        ➡️ СЛЕДУЮЩИЙ ДЕНЬ
      </button>
    </div>
  );
}
