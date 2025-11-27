'use client';

import type { GameState, GameAction } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';
import { actions, jobs } from '@/lib/game-data';

type CategoryType = 'resource' | 'needs' | 'social' | 'shop' | 'leisure' | 'business' | 'all';

export default function ExpandedActionsPanel({ state, onNextDay }: { state: GameState; onNextDay: () => void }) {
  const { setGameState, addLog, addXP, nextDay } = useGameStore();
  const [category, setCategory] = useState<CategoryType>('resource');
  const [actionsUsed, setActionsUsed] = useState(0);

  const filteredActions = actions.filter(a => 
    category === 'all' ? true : a.category === category
  );

  const executeAction = (action: GameAction) => {
    if (actionsUsed >= 5) {
      addLog('❌ Действия закончились! Переди на следующий день.');
      return;
    }

    try {
      const result = action.execute(state, action);
      if (result.newState) setGameState(result.newState);
      if (result.log) addLog(result.log);
      if ('xp' in result && result.xp) addXP(result.xp.skill, result.xp.amount);
      setActionsUsed(actionsUsed + 1);
    } catch (e) {
      addLog('⚠️ Ошибка при выполнении действия');
    }
  };

  const handleNextDay = () => {
    nextDay();
    setActionsUsed(0);
    addLog('📅 Новый день!');
  };

  const categories: { id: CategoryType; label: string; emoji: string }[] = [
    { id: 'resource', label: 'Заработок', emoji: '💰' },
    { id: 'needs', label: 'Нужды', emoji: '🛒' },
    { id: 'all', label: 'Все', emoji: '⭐' },
  ];

  return (
    <div className="overflow-y-auto h-full p-3 flex flex-col">
      {/* Info */}
      <div className="mb-2 p-2 bg-blue-900/50 rounded text-xs">
        Действий: <span className="font-bold">{actionsUsed}/5</span> | Деньги: <span className="font-bold">${Math.round(state.money)}</span>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap transition ${
              category === cat.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Actions Grid */}
      <div className="grid grid-cols-2 gap-1 mb-3 flex-1 overflow-y-auto">
        {filteredActions.map(action => {
          const canExecute = action.requirementsMet(state, action);
          return (
            <button
              key={action.id}
              onClick={() => canExecute && executeAction(action)}
              disabled={!canExecute}
              className={`p-2 rounded text-xs font-semibold transition ${
                !canExecute
                  ? 'bg-gray-700 text-gray-500 opacity-40 cursor-not-allowed'
                  : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 hover:border-gray-600'
              }`}
              title={!canExecute ? action.requirementsMet.toString() : ''}
            >
              <div className="font-bold text-sm mb-0.5">{action.name.split(' ').slice(0, 2).join(' ')}</div>
              <div className="text-xs text-gray-300 line-clamp-1">{action.description.substring(0, 30)}</div>
              {action.cost > 0 && <div className="text-xs mt-0.5 text-yellow-300">-${action.cost}</div>}
            </button>
          );
        })}
      </div>

      <button
        onClick={handleNextDay}
        className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-2 rounded-lg transition text-sm"
      >
        ➡️ СЛЕДУЮЩИЙ ДЕНЬ
      </button>
    </div>
  );
}
