'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { conflictEvents } from '@/lib/game-data';
import { useState } from 'react';

export default function ConflictPanel({ state }: { state: GameState }) {
  const { setGameState, addLog, addXP } = useGameStore();
  const [selectedConflict, setSelectedConflict] = useState<typeof conflictEvents[0] | null>(null);

  const startConflict = () => {
    const conflict = conflictEvents[Math.floor(Math.random() * conflictEvents.length)];
    setSelectedConflict(conflict);
  };

  const handleChoice = (choiceId: string) => {
    if (!selectedConflict) return;
    const choice = selectedConflict.choices.find(c => c.id === choiceId);
    if (!choice) return;

    if (!choice.requirements(state)) {
      addLog(`❌ Требования: ${choice.reqsText}`);
      return;
    }

    const result = choice.execute(state);
    if (result.newState) setGameState(result.newState);
    if (result.log) addLog(result.log);
    if (result.xp) addXP(result.xp.skill, result.xp.amount);

    setSelectedConflict(null);
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {!selectedConflict ? (
        <div className="space-y-3">
          <div className="text-sm font-semibold mb-2">⚔️ Конфликты:</div>
          <button
            onClick={startConflict}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-3 rounded-lg text-sm font-semibold transition"
          >
            🎲 Начать случайный конфликт
          </button>

          <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
            <div className="font-semibold text-white mb-1">⚠️ Опасно!</div>
            <div className="space-y-1">
              <div>🔴 Конфликты могут привести к травмам</div>
              <div>💰 Или потере денег</div>
              <div>🎯 Но приносят опыт</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-lg border border-red-700">
            <div className="text-sm font-semibold mb-2 text-red-300">{selectedConflict.name}</div>
            <div className="text-xs text-gray-200 mb-2">{selectedConflict.description}</div>
            <div className="text-xs text-gray-300">
              ⚔️ Противники: {selectedConflict.opponents.count} x {selectedConflict.opponents.name}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold">Выбор действия:</div>
            {selectedConflict.choices.map(choice => {
              const canExecute = choice.requirements(state);
              return (
                <button
                  key={choice.id}
                  onClick={() => handleChoice(choice.id)}
                  disabled={!canExecute}
                  className={`w-full p-3 rounded-lg border text-left transition ${
                    canExecute
                      ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer'
                      : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="text-sm font-semibold">{choice.text}</div>
                  {!canExecute && <div className="text-xs text-red-300 mt-1">Требуется: {choice.reqsText}</div>}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setSelectedConflict(null)}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded text-xs font-semibold transition"
          >
            ❌ Отменить конфликт
          </button>
        </div>
      )}
    </div>
  );
}
