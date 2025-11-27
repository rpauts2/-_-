'use client';

import type { GameState } from '@/lib/types';

export default function StatsPanel({ state }: { state: GameState }) {
  const getHealthStatus = (health: number) => {
    if (health > 80) return '✅ Отлично';
    if (health > 60) return '🟢 Хорошо';
    if (health > 40) return '🟡 Среднее';
    if (health > 20) return '🔴 Плохо';
    return '❌ Критично';
  };

  const stats = [
    { label: 'Здоровье', value: state.health, icon: '❤️', color: 'from-red-500 to-red-600', status: getHealthStatus(state.health) },
    { label: 'Гигиена', value: state.hygiene, icon: '🚿', color: 'from-blue-500 to-blue-600' },
    { label: 'Психика', value: state.motivation, icon: '🧠', color: 'from-purple-500 to-purple-600' },
    { label: 'Голод', value: state.hunger, icon: '🍽️', color: 'from-orange-500 to-orange-600' },
  ];

  const getGameStatus = () => {
    if (state.health <= 0) return '💀 Умер';
    if (state.money > 10000) return '💰 Богач!';
    if (state.money > 5000) return '💵 Успешный';
    if (state.money > 1000) return '📈 Прогресс';
    if (state.money > 100) return '📊 Развивается';
    return '🏚️ На улице';
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-4 rounded-lg border border-yellow-700">
          <div className="text-xs text-yellow-300">Деньги</div>
          <div className="text-2xl font-bold text-yellow-300">${Math.round(state.money)}</div>
        </div>
        <div className="bg-gradient-to-r from-green-900 to-green-800 p-4 rounded-lg border border-green-700">
          <div className="text-xs text-green-300">Статус</div>
          <div className="text-sm font-bold text-green-300">{getGameStatus()}</div>
        </div>
      </div>

      {stats.map(stat => (
        <div key={stat.label} className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold">{stat.icon} {stat.label}</span>
            <span className="text-xs text-gray-400">{Math.round(stat.value)}/100 {stat.status ? stat.status : ''}</span>
          </div>
          <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${stat.color} transition-all`} style={{ width: `${stat.value}%` }} />
          </div>
        </div>
      ))}

      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-2 text-sm">
        <div className="font-semibold mb-2">📦 Инвентарь:</div>
        <div>🏠 Жилье: {state.hasApartment ? '🏠 Своя' : state.hasRentedApartment ? '🏘️ Рента' : '🏚️ На улице'}</div>
        <div>💼 Работа: {state.hasJob ? '✅ Есть' : '❌ Нет'}</div>
        <div>📱 Телефон: {state.hasPhone ? '✅' : '❌'}</div>
        <div>📄 Паспорт: {state.hasPassport ? '✅' : '❌'}</div>
        <div>⚖️ Долг: ${Math.round(state.loanSharkDebt)}</div>
      </div>
    </div>
  );
}
