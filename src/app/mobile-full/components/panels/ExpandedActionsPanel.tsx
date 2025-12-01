'use client';

import type { GameState, GameAction } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';
import { actions } from '@/lib/game-data';

type CategoryType = 'resource' | 'needs' | 'social' | 'leisure' | 'business' | 'all';

export default function ExpandedActionsPanel({ state, onNextDay }: { state: GameState; onNextDay: () => void }) {
  const { setGameState, addLog, addXP, nextDay } = useGameStore();
  const [expandedCategory, setExpandedCategory] = useState<CategoryType | null>('resource');

  const categories: { id: CategoryType; label: string; emoji: string }[] = [
    { id: 'resource', label: 'Заработок', emoji: '💰' },
    { id: 'social', label: 'Социальные', emoji: '💬' },
    { id: 'needs', label: 'Нужды', emoji: '🍔' },
    { id: 'leisure', label: 'Досуг', emoji: '🎮' },
    { id: 'business', label: 'Бизнес', emoji: '🏢' },
  ];

  const executeAction = (action: GameAction) => {
    if (state.actionsUsedToday >= 5) {
      addLog('❌ Действия закончились! Переди на следующий день.');
      return;
    }

    try {
      const result = action.execute(state, action);
      const newLastActions = [...(state.lastActions || []), action.id].slice(-3);
      let comboBonus = '';
      
      if (newLastActions.length === 3) {
        if ((newLastActions.includes('gym') && newLastActions.includes('healthy_food') && newLastActions.includes('shower')) ||
            (newLastActions.includes('hospital') && newLastActions.includes('medicine') && newLastActions.includes('sleep'))) {
          comboBonus = ' 💎 КОМБО! +15 здоровья!';
          if (result.newState) result.newState.health = Math.min(100, (result.newState.health || state.health) + 15);
        }
        if ((newLastActions.includes('work') && newLastActions.includes('study') && newLastActions.includes('sleep'))) {
          comboBonus = ' 🧠 КОМБО! +20 XP!';
          addXP('intelligence', 20);
        }
      }

      if (result.newState) setGameState(result.newState);
      if (result.log) addLog(result.log + comboBonus);
      if ('xp' in result && result.xp) addXP((result.xp as any).skill, (result.xp as any).amount);
      setGameState({ actionsUsedToday: state.actionsUsedToday + 1, lastActions: newLastActions });
    } catch (e) {
      addLog('⚠️ Ошибка при выполнении действия');
    }
  };

  return (
    <div className="overflow-y-auto h-full flex flex-col bg-gray-950">
      {/* HEADER INFO */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-2 sticky top-0 z-10 border-b border-blue-700">
        <div className="text-xs space-y-1">
          <div>⚡ Действий: <span className="font-bold text-yellow-300">{state.actionsUsedToday}/5</span></div>
          <div>💰 Баланс: <span className="font-bold text-yellow-300">${Math.round(state.money)}</span></div>
        </div>
      </div>

      {/* КАТЕГОРИИ */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2 space-y-2">
          {categories.map(cat => {
            const isExpanded = expandedCategory === cat.id;
            const catActions = actions.filter(a => a.category === cat.id && a.category !== 'shop');
            if (catActions.length === 0) return null;

            return (
              <div key={cat.id}>
                <button
                  onClick={() => setExpandedCategory(isExpanded ? null : cat.id)}
                  className={`w-full flex justify-between items-center p-2 rounded-lg border transition ${
                    isExpanded
                      ? 'bg-blue-600 border-blue-500'
                      : 'bg-gray-700 hover:bg-gray-600 border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{cat.emoji}</span>
                    <span className="font-semibold text-xs">{cat.label}</span>
                    <span className="text-xs bg-black/30 px-2 py-0.5 rounded">{catActions.length}</span>
                  </div>
                  <span className="text-xs">{isExpanded ? '▼' : '▶'}</span>
                </button>

                {isExpanded && (
                  <div className="mt-1.5 space-y-1 pl-1">
                    {catActions.map(action => {
                      const canExecute = action.requirementsMet(state, action);
                      return (
                        <button
                          key={action.id}
                          onClick={() => canExecute && executeAction(action)}
                          disabled={!canExecute}
                          className={`w-full p-1.5 rounded-lg text-left transition text-xs border ${
                            canExecute
                              ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                              : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <div className="font-semibold line-clamp-1">{action.name}</div>
                          <div className="text-gray-400 line-clamp-1 text-xs">{action.description}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* NEXT DAY BUTTON */}
      <div className="p-2 border-t border-gray-800">
        <button
          onClick={() => nextDay()}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-2 rounded-lg transition text-sm"
        >
          ➡️ СЛЕДУЮЩИЙ ДЕНЬ
        </button>
      </div>
    </div>
  );
}
