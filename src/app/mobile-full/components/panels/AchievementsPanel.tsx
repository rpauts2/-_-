'use client';

import type { GameState } from '@/lib/types';

export default function AchievementsPanel({ state }: { state: GameState }) {
  const unlockedCount = (state.achievements || []).filter(a => a.unlocked).length;
  const totalCount = (state.achievements || []).length;

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Progress */}
      <div className="bg-gradient-to-r from-yellow-900/50 to-orange-900/50 p-4 rounded-lg border border-yellow-700">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-yellow-300">🏆 ДОСТИЖЕНИЯ</h3>
          <span className="text-sm font-bold text-yellow-200">{unlockedCount}/{totalCount}</span>
        </div>
        <div className="w-full bg-black/30 h-3 rounded overflow-hidden">
          <div className="h-full bg-gradient-to-r from-yellow-500 to-orange-500" style={{ width: `${(unlockedCount / totalCount) * 100}%` }} />
        </div>
      </div>

      {/* Achievements */}
      <div className="space-y-2">
        {(state.achievements || []).map((achievement, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg border transition ${
              achievement.unlocked
                ? 'bg-gradient-to-r from-green-900/50 to-emerald-900/50 border-green-700/50 animate-pulse shadow-lg shadow-green-900/30'
                : 'bg-gray-900/50 border-gray-700/50 opacity-70 hover:opacity-100 hover:border-gray-600'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="font-bold text-sm">{achievement.name}</div>
                <div className="text-xs text-gray-300 mt-1">{achievement.desc}</div>
              </div>
              <div className="text-xl ml-2">
                {achievement.unlocked ? '✅' : '🔒'}
              </div>
            </div>
            {achievement.unlocked && achievement.unlockedDay && (
              <div className="text-xs text-yellow-400 mt-1">День: {achievement.unlockedDay}</div>
            )}
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300 space-y-1">
        <div className="font-bold text-gray-200">📋 О достижениях:</div>
        <div>• Выполняй цели и разблокируй достижения</div>
        <div>• Скрытые достижения открываются при концовках</div>
        <div>• Вся коллекция доступна в сохранении</div>
      </div>
    </div>
  );
}
