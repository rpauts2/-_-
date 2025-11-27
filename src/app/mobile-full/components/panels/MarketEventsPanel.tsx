'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

const marketEvents = [
  { id: 'boom', name: '📈 Бум на рынке', effect: 1.2, desc: 'Все цены взлетели! Прибыль +20%' },
  { id: 'crash', name: '📉 Крах рынка', effect: 0.8, desc: 'Цены упали. Прибыль -20%' },
  { id: 'inflation', name: '💸 Инфляция', effect: 0.9, desc: 'Деньги дешевеют на 10%' },
  { id: 'opportunity', name: '🎁 Выгодная сделка', effect: 1.3, desc: 'Найдена выгодная закупка +30%' },
  { id: 'crisis', name: '🔴 Кризис', effect: 0.7, desc: 'Экономический кризис -30%' },
];

export default function MarketEventsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const triggerEvent = (eventId: string) => {
    const event = marketEvents.find(e => e.id === eventId);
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
          {marketEvents.map(event => (
            <button
              key={event.id}
              onClick={() => triggerEvent(event.id)}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 hover:border-gray-600 text-left transition"
            >
              <div className="font-semibold text-sm">{event.name}</div>
              <div className="text-xs text-gray-400 mt-1">{event.desc}</div>
              <div className="text-xs text-orange-300 mt-1">
                Коэффициент: x{event.effect}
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
