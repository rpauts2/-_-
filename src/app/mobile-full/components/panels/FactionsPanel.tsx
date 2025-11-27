'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

export default function FactionsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const joinFaction = (faction: 'bandits' | 'police') => {
    if (state.currentAlly === faction) {
      addLog('✅ Уже входишь в эту фракцию!');
      return;
    }

    if (state.currentAlly !== 'none') {
      addLog(`❌ Нельзя менять фракцию прямо сейчас! Сначала выйди из текущей.`);
      return;
    }

    const startingRep = 30;
    const startingMoney = faction === 'bandits' ? 500 : 300;

    if (faction === 'bandits') {
      setGameState({
        currentAlly: faction,
        banditsReputation: startingRep,
        money: state.money + startingMoney,
        criminalPoints: state.criminalPoints + 50,
      });
      addLog(`🔴 ПРИСОЕДИНИЛСЯ К БАНДИТАМ! +$${startingMoney}, репутация +${startingRep}`);
    } else {
      setGameState({
        currentAlly: faction,
        policeReputation: startingRep,
        money: state.money + startingMoney,
        legalPoints: state.legalPoints + 50,
      });
      addLog(`🟢 ПРИСОЕДИНИЛСЯ К ПОЛИЦИИ! +$${startingMoney}, репутация +${startingRep}`);
    }
  };

  const leaveFaction = () => {
    if (state.currentAlly === 'none') {
      addLog('❌ Ты не входишь ни в какую фракцию!');
      return;
    }

    addLog(`👋 Ты покинул фракцию ${state.currentAlly === 'bandits' ? 'бандитов' : 'полицию'}`);
    setGameState({
      currentAlly: 'none',
      banditsReputation: 0,
      policeReputation: 0,
    });
  };

  const getCurrentFactionInfo = () => {
    if (state.currentAlly === 'bandits') {
      return {
        emoji: '🔴',
        name: 'БАНДИТЫ',
        desc: 'Криминальная фракция. Защита от конкурентов, прибыльные миссии.',
        reputation: state.banditsReputation,
      };
    }
    if (state.currentAlly === 'police') {
      return {
        emoji: '🟢',
        name: 'ПОЛИЦИЯ',
        desc: 'Правоохранительные органы. Легальные миссии, защита от наказания.',
        reputation: state.policeReputation,
      };
    }
    return null;
  };

  const currentInfo = getCurrentFactionInfo();

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Info */}
      <div className="bg-gradient-to-r from-purple-900 to-pink-900 p-3 rounded-lg border border-purple-700 text-xs text-purple-300">
        🤝 Присоединяйся к фракции и получи бонусы, миссии и защиту!
      </div>

      {/* Current Faction */}
      {currentInfo && (
        <div className={`p-4 rounded-lg border-2 ${state.currentAlly === 'bandits' ? 'bg-red-900/50 border-red-700' : 'bg-blue-900/50 border-blue-700'}`}>
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-bold text-xl">{currentInfo.emoji} {currentInfo.name}</h3>
              <p className="text-xs text-gray-300 mt-1">{currentInfo.desc}</p>
            </div>
            <button
              onClick={leaveFaction}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-bold transition"
            >
              ❌ ВЫЙТИ
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-black/30 p-2 rounded">
              <div className="text-xs text-gray-300">⭐ Репутация</div>
              <div className="text-lg font-bold text-yellow-300">{currentInfo.reputation}%</div>
            </div>
            <div className="bg-black/30 p-2 rounded">
              <div className="text-xs text-gray-300">📋 Миссий</div>
              <div className="text-lg font-bold text-blue-300">{state.factionMissions}</div>
            </div>
          </div>

          <div className="w-full bg-black/30 h-2 rounded overflow-hidden">
            <div className={`h-full ${state.currentAlly === 'bandits' ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${currentInfo.reputation}%` }} />
          </div>

          <div className="text-xs text-gray-300 mt-3 p-2 bg-black/20 rounded">
            {currentInfo.reputation > 70 ? '✅ Ты очень доверенный в этой фракции!' : currentInfo.reputation > 40 ? '⚠️ Нужно поднять репутацию' : '❌ Репутация низкая, выполняй больше миссий'}
          </div>
        </div>
      )}

      {/* Available Factions */}
      {state.currentAlly === 'none' && (
        <div className="space-y-3">
          <h3 className="font-bold text-gray-200">Доступные фракции:</h3>

          {/* Bandits */}
          <div className="bg-gradient-to-br from-red-900/50 to-orange-900/50 p-4 rounded-lg border border-red-700/50">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-red-300 text-lg">🔴 БАНДИТЫ</h4>
                <p className="text-xs text-gray-300 mt-1">Криминальная группировка. Защита, прибыль, опасность.</p>
              </div>
            </div>

            <div className="space-y-2 text-xs mb-3">
              <div className="bg-black/30 p-2 rounded">✅ Защита от конкурентов и врагов</div>
              <div className="bg-black/30 p-2 rounded">✅ Прибыльные криминальные миссии</div>
              <div className="bg-black/30 p-2 rounded">❌ Повышение внимания копов</div>
            </div>

            <button
              onClick={() => joinFaction('bandits')}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded font-bold transition"
            >
              🔴 ПРИСОЕДИНИТЬСЯ
            </button>
          </div>

          {/* Police */}
          <div className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 p-4 rounded-lg border border-blue-700/50">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-blue-300 text-lg">🟢 ПОЛИЦИЯ</h4>
                <p className="text-xs text-gray-300 mt-1">Правоохранители. Легальные миссии, защита, авторитет.</p>
              </div>
            </div>

            <div className="space-y-2 text-xs mb-3">
              <div className="bg-black/30 p-2 rounded">✅ Защита от преследования</div>
              <div className="bg-black/30 p-2 rounded">✅ Легальные доходные миссии</div>
              <div className="bg-black/30 p-2 rounded">❌ Не сможешь делать криминальные дела</div>
            </div>

            <button
              onClick={() => joinFaction('police')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded font-bold transition"
            >
              🟢 ПРИСОЕДИНИТЬСЯ
            </button>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs space-y-2 text-gray-300">
        <div className="font-bold text-gray-200">📋 О фракциях:</div>
        <div>• Репутация влияет на миссии и награды</div>
        <div>• Враги могут быть нейтрализованы фракцией</div>
        <div>• Разные пути -> разные концовки</div>
        <div>• Можно выйти в любой момент</div>
      </div>
    </div>
  );
}
