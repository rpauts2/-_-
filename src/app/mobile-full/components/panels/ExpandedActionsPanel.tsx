'use client';

import type { GameState, GameAction } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';
import { actions, jobs } from '@/lib/game-data';

type CategoryType = 'resource' | 'needs' | 'social' | 'shop' | 'leisure' | 'business' | 'all';

export default function ExpandedActionsPanel({ state, onNextDay }: { state: GameState; onNextDay: () => void }) {
  const { setGameState, addLog, addXP, nextDay } = useGameStore();
  const [expandedCategory, setExpandedCategory] = useState<CategoryType | null>('resource');

  const categories: { id: CategoryType; label: string; emoji: string }[] = [
    { id: 'resource', label: 'Заработок', emoji: '💰' },
    { id: 'social', label: 'Социальные', emoji: '💬' },
    { id: 'needs', label: 'Нужды', emoji: '🍔' },
    { id: 'shop', label: 'Магазин', emoji: '🛍️' },
    { id: 'leisure', label: 'Досуг', emoji: '🎮' },
    { id: 'business', label: 'Бизнес', emoji: '🏢' },
  ];

  const filteredActions = expandedCategory === null 
    ? actions.filter(a => a.category !== 'shop') 
    : actions.filter(a => a.category === expandedCategory && a.category !== 'shop');

  const executeAction = (action: GameAction) => {
    if (state.actionsUsedToday >= 5) {
      addLog('❌ Действия закончились! Переди на следующий день.');
      return;
    }

    try {
      const result = action.execute(state, action);
      const newLastActions = [...(state.lastActions || []), action.id].slice(-3);
      let comboBonus = '';
      
      // КОМБО-СИСТЕМА
      if (newLastActions.length === 3) {
        if ((newLastActions.includes('gym') && newLastActions.includes('healthy_food') && newLastActions.includes('shower')) ||
            (newLastActions.includes('hospital') && newLastActions.includes('medicine') && newLastActions.includes('sleep'))) {
          comboBonus = ' 💎 КОМБО БОНУС! +15 здоровья!';
          if (result.newState) result.newState.health = Math.min(100, (result.newState.health || state.health) + 15);
        }
        if ((newLastActions.includes('work') && newLastActions.includes('study') && newLastActions.includes('sleep'))) {
          comboBonus = ' 🧠 КОМБО БОНУС! +20 XP!';
          addXP('intelligence', 20);
        }
        if ((newLastActions.includes('crime') && newLastActions.includes('stealth') && newLastActions.includes('fence'))) {
          comboBonus = ' 🔴 КРИМИНАЛЬНЫЙ КОМБО! +30% прибыль!';
          if (result.newState && result.newState.money) result.newState.money *= 1.3;
        }
      }

      // ПУТИ (криминал/легаль)
      if (action.id?.includes('crime') || action.id?.includes('steal') || action.id?.includes('deal')) {
        if (result.newState) result.newState.criminalPoints = (result.newState.criminalPoints || state.criminalPoints) + 1;
      } else if (action.id?.includes('work') || action.id?.includes('study') || action.id?.includes('legitimate')) {
        if (result.newState) result.newState.legalPoints = (result.newState.legalPoints || state.legalPoints) + 1;
      }

      // СЛУЧАЙНЫЕ СОБЫТИЯ (15% шанс при каждом действии)
      if (Math.random() < 0.15) {
        try {
          const { randomEvents } = require('@/lib/game-data');
          const randomEvent = randomEvents[Math.floor(Math.random() * randomEvents.length)];
          const eventResult = Math.random() < 0.5 ? randomEvent.optionA.execute(result.newState || state) : randomEvent.optionB.execute(result.newState || state);
          if (eventResult.newState) Object.assign(result.newState || {}, eventResult.newState);
          if (eventResult.log) addLog(`🎲 ${randomEvent.name}: ${eventResult.log}`);
        } catch(e) {}
      }

      if (result.newState) setGameState(result.newState);
      if (result.log) addLog(result.log + comboBonus);
      if ('xp' in result && result.xp) addXP((result.xp as any).skill, (result.xp as any).amount);
      setGameState({ actionsUsedToday: state.actionsUsedToday + 1, lastActions: newLastActions });
    } catch (e) {
      addLog('⚠️ Ошибка при выполнении действия');
    }
  };

  const handleNextDay = () => {
    nextDay();
  };

  return (
    <div className="overflow-y-auto h-full p-3 flex flex-col">
      {/* ИНФО */}
      <div className="mb-2 p-2 bg-blue-900/50 rounded text-xs">
        Действий: <span className="font-bold">{state.actionsUsedToday}/5</span> | 💰 <span className="font-bold">${Math.round(state.money)}</span>
      </div>

      {/* КАТЕГОРИИ С ВЫПАДАЮЩИМ МЕНЮ */}
      <div className="space-y-1 mb-3">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
            className="w-full flex justify-between items-center p-2 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 text-white text-sm font-semibold transition"
          >
            <span>{cat.emoji} {cat.label}</span>
            <span>{expandedCategory === cat.id ? '▼' : '▶'}</span>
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
              title={action.description}
            >
              <div className="font-bold text-sm mb-0.5">{action.name.split(' ').slice(0, 2).join(' ')}</div>
              <div className="text-xs text-gray-300 line-clamp-2">{action.description}</div>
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
