'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

const schemes = [
  { 
    id: 'ponzi', 
    name: '🔺 Финансовая Пирамида', 
    req: 'Харизма >= 10',
    desc: 'Управляй притоком денег и паникой инвесторов'
  },
  { 
    id: 'insider_trading', 
    name: '📊 Инсайдерская Торговля', 
    req: 'Интеллект >= 10',
    desc: 'Собери информацию и совершай сделки'
  },
  { 
    id: 'tax_fraud', 
    name: '💼 Налоговое Мошенничество', 
    req: 'Интеллект >= 10',
    desc: 'Отмывай деньги через подставные компании'
  }
];

export default function SchemePanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const startScheme = (schemeId: string) => {
    const scheme = schemes.find(s => s.id === schemeId);
    if (!scheme) return;

    const canStart = 
      (schemeId === 'ponzi' && state.charisma.level >= 10) ||
      (schemeId === 'insider_trading' && state.intelligence.level >= 10) ||
      (schemeId === 'tax_fraud' && state.intelligence.level >= 10);

    if (!canStart) {
      addLog(`❌ Недостаточно навыков! ${scheme.req}`);
      return;
    }

    if (state.activeScheme) {
      addLog('❌ У тебя уже есть активная афера!');
      return;
    }

    setGameState({
      activeScheme: {
        schemeId: schemeId as any,
        dayStarted: state.day,
        isActive: true,
        threat: 0,
        completedNodes: [],
      } as any,
    });
    addLog(`✅ Запустил аферу: ${scheme.name}!`);
  };

  const cancelScheme = () => {
    if (!state.activeScheme) return;
    setGameState({ activeScheme: null });
    addLog('❌ Прекратил аферу');
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Active Scheme */}
      {state.activeScheme && (
        <div className="bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-lg border border-red-700">
          <div className="text-sm font-semibold mb-2">🔴 Активная афера:</div>
          <div className="text-xs text-gray-300 mb-2">
            Схема: <span className="font-bold text-orange-300">{state.activeScheme.schemeId}</span>
          </div>
          <div className="text-xs text-gray-300 mb-3">
            Риск: <span className="font-bold text-yellow-300">{Math.round(state.activeScheme.threat * 100)}%</span>
          </div>
          <button
            onClick={cancelScheme}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded text-sm font-semibold transition"
          >
            🚫 Отменить аферу
          </button>
        </div>
      )}

      {/* Available Schemes */}
      {!state.activeScheme && (
        <div>
          <div className="text-sm font-semibold mb-2">🕵️ Аферы:</div>
          <div className="space-y-2">
            {schemes.map(scheme => {
              const canStart = 
                (scheme.id === 'ponzi' && state.charisma.level >= 10) ||
                (scheme.id === 'insider_trading' && state.intelligence.level >= 10) ||
                (scheme.id === 'tax_fraud' && state.intelligence.level >= 10);

              return (
                <button
                  key={scheme.id}
                  onClick={() => startScheme(scheme.id)}
                  disabled={!canStart}
                  className={`w-full p-3 rounded-lg border text-left transition ${
                    canStart
                      ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer'
                      : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="font-semibold text-sm">{scheme.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{scheme.desc}</div>
                  <div className="text-xs text-yellow-300 mt-1">{scheme.req}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold text-white mb-1">⚠️ Опасно!</div>
        <div className="space-y-1">
          <div>🔴 Аферы увеличивают риск ареста</div>
          <div>💰 Но могут принести большие деньги</div>
          <div>🎯 Требуют высокие навыки</div>
        </div>
      </div>
    </div>
  );
}
