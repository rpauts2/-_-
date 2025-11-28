'use client';

import type { GameState } from '@/lib/types';

export default function InventoryPanel({ state }: { state: GameState }) {
  const inventoryStats = [
    { label: 'Жилье', icon: '🏠', value: state.hasApartment ? 'Своя' : state.hasRentedApartment ? 'Рента' : 'На улице' },
    { label: 'Работа', icon: '💼', value: state.hasJob ? '✅' : '❌' },
    { label: 'Телефон', icon: '📱', value: state.hasPhone ? '✅' : '❌' },
    { label: 'Паспорт', icon: '📄', value: state.hasPassport ? '✅' : '❌' },
    { label: 'Нож', icon: '🔪', value: state.hasKnife ? '✅' : '❌' },
    { label: 'Пистолет', icon: '🔫', value: state.hasGun ? '✅' : '❌' },
    { label: 'АК-47', icon: '🎯', value: state.hasAK47 ? '✅' : '❌' },
    { label: 'Машина', icon: '🚗', value: state.hasCar ? '✅' : '❌' },
    { label: 'Вертолет', icon: '🚁', value: state.hasHelicopter ? '✅' : '❌' },
    { label: 'Диплом', icon: '🎓', value: state.hasDiploma ? '✅' : '❌' },
    { label: 'Офис', icon: '🏢', value: state.hasOffice ? '✅' : state.hasRentedOffice ? '(Рента)' : '❌' },
    { label: 'Спортзал', icon: '💪', value: state.hasGymMembership ? '✅' : '❌' },
  ];

  const importantItems = inventoryStats.filter(item => item.value === '✅' || (item.label === 'Жилье' && item.value !== '🏚️ На улице'));

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Main Inventory */}
      <div className="bg-gradient-to-r from-purple-900 to-purple-800 p-4 rounded-lg border border-purple-700">
        <h3 className="font-semibold mb-3 text-purple-300">📦 Основной инвентарь:</h3>
        {state.inventory && state.inventory.length > 0 ? (
          <div className="space-y-2 text-sm">
            {state.inventory.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center bg-purple-900/50 p-2 rounded">
                <span>{item.name}</span>
                <span className="text-purple-300">x{item.quantity}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-purple-300">Пусто</div>
        )}
      </div>

      {/* Storage */}
      <div className="bg-gradient-to-r from-green-900 to-green-800 p-4 rounded-lg border border-green-700">
        <h3 className="font-semibold mb-3 text-green-300">🏪 Хранилище:</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center bg-green-900/50 p-2 rounded">
            <span>💰 Деньги</span>
            <span className="text-green-300">${Math.round(state.storage.money)}</span>
          </div>
          {state.storage.items && state.storage.items.length > 0 ? (
            state.storage.items.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center bg-green-900/50 p-2 rounded text-sm">
                <span>{item.name}</span>
                <span className="text-green-300">x{item.quantity}</span>
              </div>
            ))
          ) : (
            <div className="text-sm text-green-300">Нет предметов</div>
          )}
        </div>
      </div>

      {/* Key Items */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 rounded-lg border border-blue-700">
        <h3 className="font-semibold mb-3 text-blue-300">🔑 Достижения (не покупаются в магазине):</h3>
        <div className="text-xs text-blue-400 mb-3">Эти предметы получаются через события, действия и прогресс в игре, не в магазине!</div>
        <div className="grid grid-cols-2 gap-2">
          {importantItems.length > 0 ? (
            importantItems.map(item => (
              <div key={item.label} className="bg-blue-900/50 p-3 rounded text-center">
                <div className="text-2xl mb-1">{item.icon}</div>
                <div className="text-xs text-blue-300">{item.label}</div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-sm text-blue-300">Нету</div>
          )}
        </div>
      </div>

      {/* All Items Status */}
      <div className="bg-gradient-to-r from-orange-900 to-orange-800 p-4 rounded-lg border border-orange-700">
        <h3 className="font-semibold mb-3 text-orange-300">📋 Все предметы:</h3>
        <div className="grid grid-cols-2 gap-2">
          {inventoryStats.map(item => (
            <div key={item.label} className="flex justify-between items-center bg-orange-900/50 p-2 rounded text-xs">
              <span>{item.icon} {item.label}</span>
              <span className={item.value === '✅' ? 'text-green-400' : item.value === '❌' ? 'text-red-400' : 'text-yellow-400'}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Debt Info */}
      {(state.loanSharkDebt > 0 || state.bankLoanDebt > 0) && (
        <div className="bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-lg border border-red-700">
          <h3 className="font-semibold mb-2 text-red-300">⚠️ Долги:</h3>
          <div className="space-y-1 text-sm">
            {state.loanSharkDebt > 0 && (
              <div className="flex justify-between">
                <span>🦈 Ростовщик:</span>
                <span className="text-red-300">${Math.round(state.loanSharkDebt)}</span>
              </div>
            )}
            {state.bankLoanDebt > 0 && (
              <div className="flex justify-between">
                <span>🏦 Банк:</span>
                <span className="text-red-300">${Math.round(state.bankLoanDebt)}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
