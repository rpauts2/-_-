'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { marketEvents } from '@/lib/game-data';

const displayEvents = marketEvents.map(e => ({ 
  id: e.text.split('!')[0].substring(0, 10), 
  name: e.text.split('!')[0].substring(0, 25), 
  effect: 1 + (e.effect > 0 ? e.effect : -Math.abs(e.effect)), 
  desc: e.text.substring(0, 60) + '...' 
}));

export default function MarketEventsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const triggerEvent = (eventId: string) => {
    const event = marketEvents.find(e => String(e.text).includes(eventId));
    if (!event || !state.company) return;

    const newCapital = Math.round(state.company.capital * event.effect);
    const diff = newCapital - state.company.capital;

    setGameState({
      company: {
        ...state.company,
        capital: newCapital,
      } as any,
    });

    const sign = diff > 0 ? '✅' : '❌';
    const amount = Math.abs(diff);
    addLog(`${sign} ${event.name}: Капитал ${diff > 0 ? '+' : '-'}$${amount}`);
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      <div className="text-sm font-semibold mb-2">🌍 Рыночные события:</div>
      
      {state.company ? (
        <div className="space-y-2">
          {displayEvents.map(event => (
            <button
              key={event.id}
              onClick={() => triggerEvent(event.id)}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 hover:border-gray-600 text-left transition"
            >
              <div className="font-semibold text-sm">{event.name}</div>
              <div className="text-xs text-gray-400 mt-1">{event.desc}</div>
              <div className="text-xs text-orange-300 mt-1">
                Коэффициент: x{event.effect.toFixed(2)}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
          ℹ️ Создай компанию в Бизнесе, чтобы увидеть события
        </div>
      )}

      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300 mt-4">
        <div className="font-semibold text-white mb-1">📊 Информация</div>
        <div className="space-y-1">
          <div>🌍 Случайные события влияют на рынок</div>
          <div>📈 Позитивные события дают шанс расти</div>
          <div>📉 Негативные события снижают капитал</div>
        </div>
      </div>
    </div>
  );
}
