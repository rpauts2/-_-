'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

const properties = [
  { id: 'apartment', name: '🏠 Квартира', price: 100000, flag: 'hasApartment', desc: 'Собственная квартира - база для жизни' },
  { id: 'office', name: '🏢 Офис', price: 500000, flag: 'hasOffice', desc: 'Офис для бизнеса - основа компании' },
  { id: 'rent_apt', name: '🏘️ Аренда квартиры', price: 500, flag: 'hasRentedApartment', desc: 'Месячная аренда квартиры' },
  { id: 'rent_office', name: '🏗️ Аренда офиса', price: 2000, flag: 'hasRentedOffice', desc: 'Месячная аренда офиса' },
];

export default function RealEstatePanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const buyProperty = (property: typeof properties[0]) => {
    const flagKey = property.flag as keyof GameState;
    if ((state as any)[flagKey]) {
      addLog(`❌ У тебя уже есть ${property.name}!`);
      return;
    }
    if (state.money < property.price) {
      addLog(`❌ Недостаточно денег! Нужно $${property.price}, а у тебя $${Math.round(state.money)}`);
      return;
    }

    setGameState({
      money: state.money - property.price,
      [flagKey]: true,
    } as any);
    addLog(`✅ Купил ${property.name} за $${property.price}!`);
  };

  const rentProperty = (property: typeof properties[0]) => {
    const flagKey = property.flag as keyof GameState;
    if ((state as any)[flagKey]) {
      addLog(`❌ У тебя уже есть аренда!`);
      return;
    }
    if (state.money < property.price) {
      addLog(`❌ Недостаточно денег!`);
      return;
    }

    setGameState({
      money: state.money - property.price,
      [flagKey]: true,
    } as any);
    addLog(`✅ Арендовал ${property.name} на месяц за $${property.price}!`);
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      <div className="text-sm font-semibold mb-2">🏠 Недвижимость:</div>

      {/* Owned Properties */}
      <div className="bg-green-900 p-3 rounded-lg border border-green-700 text-xs text-gray-300">
        <div className="font-semibold text-white mb-1">✅ Твоя недвижимость:</div>
        {state.hasApartment && <div>🏠 Квартира</div>}
        {state.hasRentedApartment && <div>🏘️ Аренда квартиры</div>}
        {state.hasOffice && <div>🏢 Офис</div>}
        {state.hasRentedOffice && <div>🏗️ Аренда офиса</div>}
        {!state.hasApartment && !state.hasRentedApartment && !state.hasOffice && !state.hasRentedOffice && (
          <div className="text-gray-400">Нет недвижимости</div>
        )}
      </div>

      {/* Properties to Buy */}
      <div className="space-y-2">
        <div className="text-xs font-semibold">🛒 Доступно для покупки:</div>
        {properties.slice(0, 2).map(prop => {
          const flagKey = prop.flag as keyof GameState;
          const owned = (state as any)[flagKey];
          const canBuy = state.money >= prop.price && !owned;

          return (
            <button
              key={prop.id}
              onClick={() => buyProperty(prop)}
              disabled={!canBuy}
              className={`w-full p-3 rounded-lg border text-left transition ${
                canBuy
                  ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer'
                  : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="font-semibold text-sm">{prop.name}</div>
              <div className="text-xs text-gray-400 mt-1">{prop.desc}</div>
              <div className="text-xs text-yellow-300 mt-1">
                {owned ? '✅ Куплено' : canBuy ? `$${prop.price}` : `Нужно $${prop.price}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Rentals */}
      <div className="space-y-2">
        <div className="text-xs font-semibold">🏘️ Аренда (ежемесячно):</div>
        {properties.slice(2).map(prop => {
          const flagKey = prop.flag as keyof GameState;
          const owned = (state as any)[flagKey];
          const canRent = state.money >= prop.price && !owned;

          return (
            <button
              key={prop.id}
              onClick={() => rentProperty(prop)}
              disabled={!canRent}
              className={`w-full p-3 rounded-lg border text-left transition ${
                canRent
                  ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer'
                  : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="font-semibold text-sm">{prop.name}</div>
              <div className="text-xs text-gray-400 mt-1">{prop.desc}</div>
              <div className="text-xs text-yellow-300 mt-1">
                {owned ? '✅ Арендуется' : canRent ? `$${prop.price}/мес` : `Нужно $${prop.price}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold text-white mb-1">ℹ️ Недвижимость</div>
        <div className="space-y-1">
          <div>🏠 Квартира: +10 мотивации, требование для работы</div>
          <div>🏢 Офис: база для развития бизнеса</div>
          <div>🏘️ Аренда: дешевле, но нет собственности</div>
        </div>
      </div>
    </div>
  );
}
