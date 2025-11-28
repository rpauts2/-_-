'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { randomEvents, conflictEvents } from '@/lib/game-data';
import { useState } from 'react';

export default function EventsAndConflictPanel({ state }: { state: GameState }) {
  const { setGameState, addLog, addXP } = useGameStore();
  const [activeTab, setActiveTab] = useState<'events' | 'conflicts'>('events');
  const [selectedEvent, setSelectedEvent] = useState<typeof randomEvents[0] | null>(null);
  const [selectedConflict, setSelectedConflict] = useState<typeof conflictEvents[0] | null>(null);

  // Check if can start event (once per 3 days)
  const canStartEvent = () => {
    return state.day - state.lastEventDay >= 3;
  };

  const daysUntilNextEvent = () => {
    const daysPassed = state.day - state.lastEventDay;
    return Math.max(0, 3 - daysPassed);
  };

  // Check if can start conflict (once per 3 days)
  const canStartConflict = () => {
    return state.day - state.lastConflictDay >= 3;
  };

  const daysUntilNextConflict = () => {
    const daysPassed = state.day - state.lastConflictDay;
    return Math.max(0, 3 - daysPassed);
  };

  // Events handlers
  const startRandomEvent = () => {
    if (!canStartEvent()) {
      addLog(`❌ Событие будет доступно через ${daysUntilNextEvent()} дней`);
      return;
    }
    const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
    setSelectedEvent(event);
  };

  const handleEventChoice = (option: 'A' | 'B') => {
    if (!selectedEvent) return;
    const choice = option === 'A' ? selectedEvent.optionA : selectedEvent.optionB;
    const result = choice.execute(state);
    
    if (result.newState) setGameState({ ...result.newState, lastEventDay: state.day });
    if (result.log) addLog(result.log);

    setSelectedEvent(null);
  };

  // Conflicts handlers
  const startConflict = () => {
    if (!canStartConflict()) {
      addLog(`❌ Конфликт будет доступен через ${daysUntilNextConflict()} дней`);
      return;
    }
    const conflict = conflictEvents[Math.floor(Math.random() * conflictEvents.length)];
    setSelectedConflict(conflict);
  };

  const handleConflictChoice = (choiceId: string) => {
    if (!selectedConflict) return;
    const choice = selectedConflict.choices.find(c => c.id === choiceId);
    if (!choice) return;

    if (!choice.requirements(state)) {
      addLog(`❌ Требования: ${choice.reqsText}`);
      return;
    }

    const result = choice.execute(state);
    if (result.newState) setGameState({ ...result.newState, lastConflictDay: state.day });
    if (result.log) addLog(result.log);
    if (result.xp) addXP(result.xp.skill, result.xp.amount);

    setSelectedConflict(null);
  };

  return (
    <div className="overflow-y-auto h-full p-3 flex flex-col space-y-3">
      {/* Tabs */}
      <div className="flex gap-2 sticky top-0 z-10 bg-gray-950 p-2 rounded-lg border border-gray-800">
        <button
          onClick={() => {
            setActiveTab('events');
            setSelectedEvent(null);
            setSelectedConflict(null);
          }}
          className={`flex-1 py-2 px-3 rounded font-semibold text-sm transition ${
            activeTab === 'events'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          🎲 События
        </button>
        <button
          onClick={() => {
            setActiveTab('conflicts');
            setSelectedEvent(null);
            setSelectedConflict(null);
          }}
          className={`flex-1 py-2 px-3 rounded font-semibold text-sm transition ${
            activeTab === 'conflicts'
              ? 'bg-red-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          ⚔️ Конфликты
        </button>
      </div>

      {/* Events Tab */}
      {activeTab === 'events' && (
        <>
          {!selectedEvent ? (
            <div className="space-y-3">
              <button
                onClick={startRandomEvent}
                disabled={!canStartEvent()}
                className={`w-full py-3 rounded-lg text-sm font-semibold transition ${
                  canStartEvent()
                    ? 'bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white cursor-pointer'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed opacity-50'
                }`}
              >
                🎲 Вызвать случайное событие{!canStartEvent() && ` (через ${daysUntilNextEvent()} д.)`}
              </button>

              <div className="grid grid-cols-1 gap-1 text-xs max-h-64 overflow-y-auto">
                {randomEvents.slice(0, 15).map(evt => (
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
                  onClick={() => handleEventChoice('A')}
                  className="p-3 bg-blue-900 hover:bg-blue-800 border border-blue-700 rounded-lg text-left transition"
                >
                  <div className="text-sm font-semibold">✅ {selectedEvent.optionA.text}</div>
                </button>
                <button
                  onClick={() => handleEventChoice('B')}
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
        </>
      )}

      {/* Conflicts Tab */}
      {activeTab === 'conflicts' && (
        <>
          {!selectedConflict ? (
            <div className="space-y-3">
              <button
                onClick={startConflict}
                disabled={!canStartConflict()}
                className={`w-full py-3 rounded-lg text-sm font-semibold transition ${
                  canStartConflict()
                    ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white cursor-pointer'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed opacity-50'
                }`}
              >
                ⚔️ Начать случайный конфликт{!canStartConflict() && ` (через ${daysUntilNextConflict()} д.)`}
              </button>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {conflictEvents.slice(0, 10).map(conf => (
                  <button
                    key={conf.id}
                    onClick={() => setSelectedConflict(conf)}
                    className="w-full p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-left transition text-xs"
                  >
                    <div className="font-semibold text-red-400">{conf.name}</div>
                    <div className="text-gray-400 line-clamp-1">{conf.description}</div>
                  </button>
                ))}
              </div>

              <div className="bg-red-900/50 p-3 rounded-lg border border-red-700 text-xs text-red-200">
                <div className="font-semibold mb-1">⚠️ Опасно!</div>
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
                      onClick={() => handleConflictChoice(choice.id)}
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
        </>
      )}
    </div>
  );
}
