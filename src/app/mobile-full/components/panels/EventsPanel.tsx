'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { randomEvents } from '@/lib/game-data';
import { useState } from 'react';

export default function EventsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog, addXP } = useGameStore();
  const [selectedEvent, setSelectedEvent] = useState<typeof randomEvents[0] | null>(null);

  const startRandomEvent = () => {
    const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
    setSelectedEvent(event);
  };

  const handleChoice = (option: 'A' | 'B') => {
    if (!selectedEvent) return;
    const choice = option === 'A' ? selectedEvent.optionA : selectedEvent.optionB;
    const result = choice.execute(state);
    
    if (result.newState) setGameState(result.newState);
    if (result.log) addLog(result.log);
    if ('xp' in result && result.xp) addXP(result.xp.skill, result.xp.amount);

    setSelectedEvent(null);
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {!selectedEvent ? (
        <div className="space-y-3">
          <div className="text-sm font-semibold mb-2">🎲 События:</div>
          <button
            onClick={startRandomEvent}
            className="w-full bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white py-3 rounded-lg text-sm font-semibold transition"
          >
            🎲 Вызвать случайное событие
          </button>

          <div className="grid grid-cols-1 gap-1 text-xs max-h-40 overflow-y-auto">
            {randomEvents.slice(0, 11).map(evt => (
              <button
                key={evt.id}
                onClick={() => setSelectedEvent(evt)}
                className="p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-left transition"
              >
                <div className="font-semibold text-yellow-400">{evt.name}</div>
                <div className="text-gray-400 text-xs line-clamp-1">{evt.description}</div>
              </button>
            ))}
          </div>

          <div className="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-xs text-blue-200">
            <div className="font-semibold mb-1">📊 Всего событий:</div>
            <div>{randomEvents.length}+ случайных ситуаций</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-yellow-900 to-amber-900 p-4 rounded-lg border border-yellow-700">
            <div className="text-sm font-semibold mb-2 text-yellow-300">{selectedEvent.name}</div>
            <div className="text-xs text-gray-200">{selectedEvent.description}</div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => handleChoice('A')}
              className="p-3 bg-blue-900 hover:bg-blue-800 border border-blue-700 rounded-lg text-left transition"
            >
              <div className="text-sm font-semibold">✅ {selectedEvent.optionA.text}</div>
            </button>
            <button
              onClick={() => handleChoice('B')}
              className="p-3 bg-red-900 hover:bg-red-800 border border-red-700 rounded-lg text-left transition"
            >
              <div className="text-sm font-semibold">❌ {selectedEvent.optionB.text}</div>
            </button>
          </div>

          <button
            onClick={() => setSelectedEvent(null)}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded text-xs font-semibold transition"
          >
            ↩️ Назад
          </button>
        </div>
      )}
    </div>
  );
}
