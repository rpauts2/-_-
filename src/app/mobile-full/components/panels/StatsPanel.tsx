'use client';

import type { GameState } from '@/lib/types';

export default function StatsPanel({ state }: { state: GameState }) {
  const stats = [
    { label: 'Здоровье', value: state.health, icon: '❤️', color: 'from-red-500 to-red-600' },
    { label: 'Гигиена', value: state.hygiene, icon: '🚿', color: 'from-blue-500 to-blue-600' },
    { label: 'Психика', value: state.motivation, icon: '🧠', color: 'from-purple-500 to-purple-600' },
    { label: 'Голод', value: state.hunger, icon: '🍽️', color: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Money */}
      <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-4 rounded-lg border border-yellow-700">
        <div className="text-sm text-yellow-300">Деньги</div>
        <div className="text-3xl font-bold text-yellow-300">${Math.round(state.money)}</div>
      </div>

      {/* Stats */}
      {stats.map(stat => (
        <div key={stat.label} className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold">
              {stat.icon} {stat.label}
            </span>
            <span className="text-xs text-gray-400">{Math.round(stat.value)}/100</span>
          </div>
          <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${stat.color} transition-all`}
              style={{ width: `${stat.value}%` }}
            />
          </div>
        </div>
      ))}

      {/* Status */}
      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-2 text-sm">
        <div>🏠 Жилье: {state.hasApartment ? 'Своя квартира' : state.hasRentedApartment ? 'Рента' : 'На улице'}</div>
        <div>💼 Работа: {state.hasJob ? 'Есть' : 'Нет'}</div>
        <div>📱 Телефон: {state.hasPhone ? 'Да' : 'Нет'}</div>
        <div>⚠️ Внимание полиции: {Math.round(state.policeAttention)}</div>
      </div>
    </div>
  );
}
