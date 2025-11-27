'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState, useEffect } from 'react';
import { useGameLogic } from '../../hooks/useGameLogic';

export default function ActionsPanel({ state, onNextDay }: { state: GameState; onNextDay: () => void }) {
  const { setGameState, addLog } = useGameStore();
  const { executeRandomEvent, workDay, rest, buyJob, trainSkill } = useGameLogic();
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [actionsUsed, setActionsUsed] = useState(0);

  useEffect(() => {
    setActionsUsed(5 - state.actionsLeft);
  }, [state.actionsLeft]);

  const executeAction = (action: () => void, id: string) => {
    if (actionsUsed >= 5) {
      addLog('❌ Действия на сегодня закончились! Переди на следующий день.');
      return;
    }
    action();
    setSelectedAction(id);
    setActionsUsed(actionsUsed + 1);
    setTimeout(() => setSelectedAction(null), 500);
  };

  const handleNextDay = () => {
    onNextDay();
    setActionsUsed(0);
    executeRandomEvent();
    addLog('📅 Новый день начался!');
  };

  const actions = [
    { 
      id: 'work', 
      label: '💼 Работа', 
      exec: workDay,
      desc: state.hasJob ? '$50+' : 'Найти' 
    },
    { 
      id: 'rest', 
      label: '😴 Отдых', 
      exec: rest,
      desc: '+25❤️' 
    },
    { 
      id: 'train_dex', 
      label: '🎯 Ловкость', 
      exec: () => trainSkill('dexterity'),
      desc: `Ур.${state.dexterity.level}` 
    },
    { 
      id: 'train_cha', 
      label: '💬 Харизма', 
      exec: () => trainSkill('charisma'),
      desc: `Ур.${state.charisma.level}` 
    },
    { 
      id: 'train_int', 
      label: '🧠 Интеллект', 
      exec: () => trainSkill('intelligence'),
      desc: `Ур.${state.intelligence.level}` 
    },
    { 
      id: 'event', 
      label: '🎲 Событие', 
      exec: executeRandomEvent,
      desc: 'Сюрприз!' 
    },
    { 
      id: 'job', 
      label: '🏢 Работа', 
      exec: buyJob,
      desc: state.hasJob ? '✓' : '-$100',
      disabled: state.hasJob
    },
    { 
      id: 'eat', 
      label: '🍽️ Еда', 
      exec: () => {
        const cost = 15;
        if (state.money < cost) {
          addLog('💰 Недостаточно денег!');
          return;
        }
        setGameState({ money: state.money - cost, hunger: Math.min(100, state.hunger - 30) });
        addLog('🍽️ Поел! (-30 голода)');
      },
      desc: `-$${15}`
    },
  ];

  return (
    <div className="overflow-y-auto h-full p-4 flex flex-col">
      <div className="mb-3 p-2 bg-blue-900 rounded text-sm">
        Действий сегодня: <span className="font-bold">{actionsUsed}/5</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mb-4 flex-1">
        {actions.map(action => (
          <button
            key={action.id}
            onClick={() => !action.disabled && executeAction(action.exec, action.id)}
            disabled={action.disabled}
            className={`p-3 rounded-lg font-semibold text-sm transition-all ${
              action.disabled
                ? 'bg-gray-700 text-gray-500 opacity-50 cursor-not-allowed'
                : selectedAction === action.id
                ? 'bg-green-600 text-white scale-95'
                : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700'
            }`}
          >
            <div className="text-lg mb-1">{action.label.split(' ')[0]}</div>
            <div className="text-xs">{action.label.split(' ').slice(1).join(' ')}</div>
            <div className="text-xs text-gray-300 mt-1">{action.desc}</div>
          </button>
        ))}
      </div>

      <button
        onClick={handleNextDay}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 rounded-lg transition"
      >
        ➡️ СЛЕДУЮЩИЙ ДЕНЬ
      </button>
    </div>
  );
}
