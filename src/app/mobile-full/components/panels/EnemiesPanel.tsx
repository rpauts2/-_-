'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

const enemyTypeEmoji = {
  business_rival: '💼',
  gang_leader: '🔴',
  loan_shark: '🦑',
  cop: '👮',
};

const enemyTypeName = {
  business_rival: 'Деловой конкурент',
  gang_leader: 'Авторитет',
  loan_shark: 'Ростовщик',
  cop: 'Коррумпированный коп',
};

export default function EnemiesPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const payoffEnemy = (enemyId: string) => {
    const enemy = state.enemies.find(e => e.id === enemyId);
    if (!enemy) return;
    
    const payoff = Math.floor(enemy.threat * 100);
    if (state.money < payoff) {
      addLog(`❌ Не хватает денег! Нужно $${payoff}`);
      return;
    }

    const updatedEnemies = state.enemies.map(e => 
      e.id === enemyId ? { ...e, threat: Math.max(0, e.threat - 30), isActive: false } : e
    );

    setGameState({
      money: state.money - payoff,
      enemies: updatedEnemies,
    });
    addLog(`✅ Откупился от ${enemy.name} за $${payoff}`);
  };

  const removeEnemy = (enemyId: string) => {
    const updatedEnemies = state.enemies.filter(e => e.id !== enemyId);
    setGameState({ enemies: updatedEnemies });
    addLog(`✅ Враг нейтрализован!`);
  };

  const activeEnemies = state.enemies.filter(e => e.isActive);

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Info */}
      <div className="bg-gradient-to-r from-red-900 to-red-800 p-3 rounded-lg border border-red-700 text-xs text-red-300">
        🎯 Враги появляются в процессе игры. Откупайся, избегай или победи их!
      </div>

      {/* Stats */}
      {state.enemies.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
            <div className="text-xs font-bold text-gray-300">👹 Врагов</div>
            <div className="text-2xl font-black text-red-400">{activeEnemies.length}</div>
          </div>
          <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
            <div className="text-xs font-bold text-gray-300">💸 Потери</div>
            <div className="text-2xl font-black text-orange-400">${Math.round(state.totalWealthLost)}</div>
          </div>
        </div>
      )}

      {/* Enemies List */}
      {activeEnemies.length > 0 ? (
        <div className="space-y-3">
          {activeEnemies.map(enemy => (
            <div key={enemy.id} className="bg-gradient-to-br from-red-900/50 to-orange-900/50 p-4 rounded-lg border border-red-700/50 animate-pulse shadow-lg shadow-red-900/30">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">
                    {(enemyTypeEmoji as any)[enemy.type]} {enemy.name}
                  </h3>
                  <p className="text-xs text-gray-300">{(enemyTypeName as any)[enemy.type]}</p>
                </div>
                <div className="text-right text-xs text-red-300">
                  Угроза: <span className="font-bold text-red-400">{enemy.threat}%</span>
                </div>
              </div>

              <div className="w-full bg-black/30 h-2 rounded mb-2">
                <div className="bg-red-500 h-full rounded" style={{ width: `${enemy.threat}%` }} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                <div className="bg-black/30 p-1.5 rounded">
                  <span className="text-gray-300">Богатство:</span>
                  <span className="text-yellow-300 font-bold"> ${enemy.wealth}</span>
                </div>
                <div className="bg-black/30 p-1.5 rounded">
                  <span className="text-gray-300">Встреча:</span>
                  <span className="text-gray-300"> День {enemy.dayMet}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => payoffEnemy(enemy.id)}
                  className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-2 rounded text-xs font-bold transition"
                  title={`Откупиться за $${Math.floor(enemy.threat * 100)}`}
                >
                  💰 Откупиться
                </button>
                <button
                  onClick={() => removeEnemy(enemy.id)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-2 rounded text-xs font-bold transition"
                  title="Нейтрализовать врага (уменьшить угрозу)"
                >
                  ⚔️ Атаковать
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gradient-to-br from-green-900/30 to-blue-900/30 p-8 rounded-lg border border-green-700/30 text-center">
          <div className="text-3xl mb-2">✨</div>
          <div className="font-bold text-green-300">Врагов нет!</div>
          <div className="text-xs text-gray-400 mt-1">Они появляются случайно во время игры</div>
        </div>
      )}

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs space-y-2 text-gray-300">
        <div className="font-bold text-gray-200">📋 О врагах:</div>
        <div>• <strong>Деловой конкурент</strong> - мешает твоему бизнесу</div>
        <div>• <strong>Авторитет</strong> - криминальная угроза</div>
        <div>• <strong>Ростовщик</strong> - требует выплат</div>
        <div>• <strong>Коп</strong> - может арестовать за преступления</div>
        <div className="text-gray-400 mt-2">Откупись деньгами или победи их в конфликте!</div>
      </div>
    </div>
  );
}
