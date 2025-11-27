'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { randomEvents, conflictEvents } from '@/lib/game-data';
import { useState } from 'react';

export default function EventsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [activeEvent, setActiveEvent] = useState<{ type: 'random' | 'conflict'; index: number } | null>(null);

  const triggerRandomEvent = () => {
    const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
    setActiveEvent({ type: 'random', index: randomEvents.indexOf(event) });
  };

  const triggerConflict = () => {
    const event = conflictEvents[Math.floor(Math.random() * conflictEvents.length)];
    setActiveEvent({ type: 'conflict', index: conflictEvents.indexOf(event) });
  };

  const handleEventChoice = (choice: 'A' | 'B', choiceObj: any) => {
    const result = choiceObj.execute(state);
    if (result.newState) setGameState(result.newState);
    if (result.log) addLog(result.log);
    setActiveEvent(null);
  };

  if (activeEvent) {
    if (activeEvent.type === 'random') {
      const event = randomEvents[activeEvent.index];
      return (
        <div className="overflow-y-auto h-full p-4 flex flex-col">
          <div className="mb-4 p-4 bg-blue-900/50 rounded-lg">
            <h3 className="font-bold text-sm mb-2">📢 {event.name}</h3>
            <p className="text-xs text-gray-300 mb-4">{event.description}</p>
            <div className="space-y-2">
              <button
                onClick={() => handleEventChoice('A', event.optionA)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded text-xs font-semibold transition text-left"
              >
                ✓ {event.optionA.text}
              </button>
              <button
                onClick={() => handleEventChoice('B', event.optionB)}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 px-3 rounded text-xs font-semibold transition text-left"
              >
                ✗ {event.optionB.text}
              </button>
            </div>
          </div>
          <button
            onClick={() => setActiveEvent(null)}
            className="mt-auto bg-gray-800 hover:bg-gray-700 text-white py-2 rounded text-sm font-semibold transition"
          >
            Закрыть
          </button>
        </div>
      );
    }
  }

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      <div className="space-y-2">
        <button
          onClick={triggerRandomEvent}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 rounded-lg transition"
        >
          🎲 Случайное событие
        </button>
        <button
          onClick={triggerConflict}
          className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 rounded-lg transition"
        >
          ⚔️ Опасная ситуация
        </button>
      </div>

      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold mb-2">📊 Статус:</div>
        <div>🚔 Внимание полиции: {Math.round(state.policeAttention)}</div>
        <div>⚖️ Долг ростовщика: ${Math.round(state.loanSharkDebt)}</div>
        <div>🏢 В тюрьме: {state.inJail ? `${state.daysInJail} дней` : 'Нет'}</div>
      </div>
    </div>
  );
}
