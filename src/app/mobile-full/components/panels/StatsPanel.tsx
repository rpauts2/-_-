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
    <div className="overflow-y-auto h-full p-4 space-y-4 bg-gradient-to-b from-gray-900/50 to-gray-800/50">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-yellow-900/80 via-yellow-800/60 to-orange-800/40 p-4 rounded-xl border border-yellow-600/50 backdrop-blur shadow-lg hover:shadow-xl hover:scale-105 transition-all transform">
          <div className="text-xs text-yellow-300 font-bold tracking-wider">💰 ДЕНЬГИ</div>
          <div className="text-3xl font-black text-yellow-300 mt-1">${Math.round(state.money)}</div>
          <div className="text-xs text-yellow-200 mt-1 opacity-75">В кармане</div>
        </div>
        <div className="bg-gradient-to-br from-green-900/80 via-green-800/60 to-teal-800/40 p-4 rounded-xl border border-green-600/50 backdrop-blur shadow-lg hover:shadow-xl hover:scale-105 transition-all transform">
          <div className="text-xs text-green-300 font-bold tracking-wider">🏆 СТАТУС</div>
          <div className="text-sm font-black text-green-300 mt-1">{getGameStatus()}</div>
          <div className="text-xs text-green-200 mt-1 opacity-75">Социальный</div>
        </div>
      </div>

      {stats.map(stat => (
        <div key={stat.label} className="bg-gradient-to-r from-gray-800/50 to-gray-700/50 p-3 rounded-lg border border-gray-700/50 backdrop-blur hover:border-gray-600/75 transition-all">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-100">{stat.icon} {stat.label}</span>
            <span className="text-xs font-bold px-2 py-0.5 bg-gray-700/50 rounded-full text-gray-300">{Math.round(stat.value)}/100 {stat.status ? stat.status : ''}</span>
          </div>
          <div className="w-full bg-gray-800 h-4 rounded-full overflow-hidden shadow-inner border border-gray-700/50">
            <div className={`h-full bg-gradient-to-r ${stat.color} transition-all duration-300 shadow-lg`} style={{ width: `${stat.value}%` }} />
          </div>
        </div>
      ))}

      <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 p-4 rounded-xl border border-purple-700/50 backdrop-blur space-y-3 text-sm">
        <div className="font-bold text-purple-300 tracking-wider">📦 ИНВЕНТАРЬ:</div>
        <div className="grid grid-cols-2 gap-2">
          <div className={`p-2 rounded-lg border ${state.hasApartment ? 'bg-green-900/50 border-green-700/50' : state.hasRentedApartment ? 'bg-blue-900/50 border-blue-700/50' : 'bg-red-900/50 border-red-700/50'}`}>
            <div className="text-xs font-bold">{state.hasApartment ? '🏠 СВОЯ' : state.hasRentedApartment ? '🏘️ РЕНТА' : '🏚️ УЛИЦА'}</div>
          </div>
          <div className={`p-2 rounded-lg border ${state.hasJob ? 'bg-green-900/50 border-green-700/50' : 'bg-red-900/50 border-red-700/50'}`}>
            <div className="text-xs font-bold">{state.hasJob ? '✅ РАБОТА' : '❌ РАБОТЫ НЕТ'}</div>
          </div>
          <div className={`p-2 rounded-lg border ${state.hasPhone ? 'bg-green-900/50 border-green-700/50' : 'bg-red-900/50 border-red-700/50'}`}>
            <div className="text-xs font-bold">{state.hasPhone ? '📱 ТЕЛЕФОН' : '❌ НЕТ'}</div>
          </div>
          <div className={`p-2 rounded-lg border ${state.hasPassport ? 'bg-green-900/50 border-green-700/50' : 'bg-red-900/50 border-red-700/50'}`}>
            <div className="text-xs font-bold">{state.hasPassport ? '📄 ПАСПОРТ' : '❌ НЕТ'}</div>
          </div>
        </div>
        <div className={`p-2 rounded-lg border ${state.loanSharkDebt > 0 ? 'bg-red-900/50 border-red-700/50' : 'bg-green-900/50 border-green-700/50'}`}>
          <div className="text-xs font-bold">⚖️ ДОЛГ: ${Math.round(state.loanSharkDebt)}</div>
        </div>
      </div>
    </div>
  );
}
