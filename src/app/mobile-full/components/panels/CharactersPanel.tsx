'use client';

import type { GameState, Companion } from '@/lib/types';
import { useGameStore } from '../../store';

export default function CharactersPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const feedCompanion = (companion: Companion) => {
    if (state.money < 3) {
      addLog('❌ Недостаточно денег на еду ($3)!');
      return;
    }

    if (!companion.isRecruited) {
      addLog('❌ Нужно сначала нанять товарища!');
      return;
    }

    const updatedCompanions = state.companions.map(c => {
      if (c.id === companion.id && 'fedCount' in c) {
        return { ...c, fedCount: (c.fedCount || 0) + 1 };
      }
      return c;
    });

    setGameState({
      money: state.money - 3,
      companions: updatedCompanions,
    });
    addLog(`✅ Покормил ${companion.name}!`);
  };

  const recruitCompanion = (companion: Companion) => {
    if (companion.isRecruited) {
      addLog('✅ Уже нанял этого товарища!');
      return;
    }

    const updatedCompanions = state.companions.map(c =>
      c.id === companion.id ? { ...c, isRecruited: true } : c
    );

    setGameState({
      companions: updatedCompanions,
    });
    addLog(`✅ Нанял ${companion.name}!`);
  };

  const vasyaCompanion = state.companions.find(c => c.id === 'vasya') as Companion | undefined;
  const colleagueCompanion = state.companions.find(c => c.id === 'colleague') as Companion | undefined;

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Info */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-3 rounded-lg border border-blue-700 text-xs text-blue-300">
        💬 Встречайте персонажей и нанимайте их как товарищей для помощи!
      </div>

      {/* Vasya */}
      {vasyaCompanion && (
        <div className={`p-4 rounded-lg border ${
          vasyaCompanion.isRecruited
            ? 'bg-gradient-to-r from-green-900 to-green-800 border-green-700'
            : 'bg-gradient-to-r from-gray-800 to-gray-700 border-gray-600'
        }`}>
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-semibold text-lg">🧔 {vasyaCompanion.name}</h3>
              <p className="text-xs text-gray-300 mt-1">Бомж из метро, помощник в выживании</p>
            </div>
            <div className={`text-2xl ${vasyaCompanion.isRecruited ? '✅' : '❌'}`} />
          </div>

          {vasyaCompanion.isRecruited ? (
            <div className="space-y-2">
              <div className="bg-black/30 p-2 rounded text-sm">
                <div className="text-xs text-gray-400 mb-1">🍖 Раз покормлено:</div>
                <div className="text-lg font-bold text-yellow-300">
                  {'fedCount' in vasyaCompanion ? vasyaCompanion.fedCount || 0 : 0}
                </div>
              </div>

              {('questActive' in vasyaCompanion && vasyaCompanion.questActive) && (
                <div className="bg-yellow-900/50 p-2 rounded text-xs text-yellow-300">
                  📜 Активный квест!
                </div>
              )}

              {('questCompleted' in vasyaCompanion && vasyaCompanion.questCompleted) && (
                <div className="bg-green-900/50 p-2 rounded text-xs text-green-300">
                  🎉 Квест выполнен!
                </div>
              )}

              <button
                onClick={() => feedCompanion(vasyaCompanion)}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-3 rounded text-sm font-semibold transition"
              >
                🍖 Покормить ($3)
              </button>
            </div>
          ) : (
            <button
              onClick={() => recruitCompanion(vasyaCompanion)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded text-sm font-semibold transition"
            >
              💼 Нанять
            </button>
          )}
        </div>
      )}

      {/* Colleague */}
      {colleagueCompanion && (
        <div className={`p-4 rounded-lg border ${
          colleagueCompanion.isRecruited
            ? 'bg-gradient-to-r from-purple-900 to-purple-800 border-purple-700'
            : 'bg-gradient-to-r from-gray-800 to-gray-700 border-gray-600'
        }`}>
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-semibold text-lg">👔 {colleagueCompanion.name}</h3>
              <p className="text-xs text-gray-300 mt-1">Бывший коллега, знает бизнес и связи</p>
            </div>
            <div className={`text-2xl ${colleagueCompanion.isRecruited ? '✅' : '❌'}`} />
          </div>

          {colleagueCompanion.isRecruited ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-black/30 p-2 rounded text-sm">
                  <div className="text-xs text-gray-400 mb-1">💔 Стресс:</div>
                  <div className="text-lg font-bold text-red-300">
                    {'stress' in colleagueCompanion ? colleagueCompanion.stress || 0 : 0}
                  </div>
                </div>
                <div className="bg-black/30 p-2 rounded text-sm">
                  <div className="text-xs text-gray-400 mb-1">❤️ Лояльность:</div>
                  <div className="text-lg font-bold text-green-300">
                    {'loyalty' in colleagueCompanion ? colleagueCompanion.loyalty || 0 : 0}
                  </div>
                </div>
              </div>

              {('isPartner' in colleagueCompanion && colleagueCompanion.isPartner) && (
                <div className="bg-purple-900/50 p-2 rounded text-xs text-purple-300">
                  🤝 Деловой партнер!
                </div>
              )}

              <button
                onClick={() => feedCompanion(colleagueCompanion)}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-3 rounded text-sm font-semibold transition"
              >
                🍽️ Угостить ($3)
              </button>
            </div>
          ) : (
            <button
              onClick={() => recruitCompanion(colleagueCompanion)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded text-sm font-semibold transition"
            >
              💼 Нанять
            </button>
          )}
        </div>
      )}

      {/* Statistics */}
      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-sm space-y-2">
        <h3 className="font-semibold text-gray-300 mb-2">📊 Статистика:</h3>
        <div className="text-xs space-y-1 text-gray-400">
          <div>🧔 Васька: {vasyaCompanion?.isRecruited ? '✅ Нанят' : '❌ Не нанят'}</div>
          <div>👔 Коллега: {colleagueCompanion?.isRecruited ? '✅ Нанят' : '❌ Не нанят'}</div>
          <div className="mt-2 pt-2 border-t border-gray-600">
            💰 Товарищи помогают в действиях и раскрывают новые возможности!
          </div>
        </div>
      </div>
    </div>
  );
}
