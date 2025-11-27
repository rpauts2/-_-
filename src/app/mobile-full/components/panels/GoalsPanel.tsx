'use client';

import type { GameState } from '@/lib/types';
import { goals } from '@/lib/game-data';

export default function GoalsPanel({ state }: { state: GameState }) {
  const achievedCount = goals.filter(g => g.isAchieved(state)).length;

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-4 rounded-lg border border-yellow-700">
        <div className="text-sm font-semibold text-yellow-300 mb-1">🎯 Достижения</div>
        <div className="text-2xl font-bold text-yellow-300">
          {achievedCount}/{goals.length}
        </div>
      </div>

      {/* Goals */}
      <div className="space-y-2">
        {goals.map(goal => {
          const progress = goal.getProgress(state);
          const isAchieved = goal.isAchieved(state);
          const percentage = Math.round((progress.value / progress.max) * 100);

          return (
            <div
              key={goal.id}
              className={`p-3 rounded-lg border transition ${
                isAchieved
                  ? 'bg-gradient-to-r from-green-900 to-green-800 border-green-700'
                  : 'bg-gradient-to-r from-gray-800 to-gray-700 border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-2 flex-1">
                  <span className="text-2xl">{goal.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{goal.title}</h3>
                    <p className="text-xs text-gray-300">{goal.description}</p>
                  </div>
                </div>
                <span className={`text-lg font-bold ${isAchieved ? '✅' : '⏳'}`} />
              </div>

              {/* Progress Bar */}
              {progress.max > 1 && (
                <div className="space-y-1">
                  <div className="w-full bg-black/30 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isAchieved
                          ? 'bg-gradient-to-r from-green-400 to-green-500'
                          : 'bg-gradient-to-r from-blue-400 to-blue-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 flex justify-between">
                    <span>
                      {progress.value}/{progress.max}
                    </span>
                    <span>{percentage}%</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Statistics */}
      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-xs space-y-2">
        <h3 className="font-semibold text-gray-300 mb-2">📊 Статистика:</h3>
        <div className="space-y-1 text-gray-400">
          <div>
            🎯 Завершено: <span className="text-yellow-300 font-bold">{achievedCount}</span>
          </div>
          <div>
            ⏳ Осталось: <span className="text-blue-300 font-bold">{goals.length - achievedCount}</span>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-600">
            ⭐ Выполняй достижения для полного прохождения игры!
          </div>
        </div>
      </div>
    </div>
  );
}
