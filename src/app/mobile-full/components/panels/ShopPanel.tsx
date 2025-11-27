'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';

interface ShopItem {
  id: string;
  name: string;
  icon: string;
  price: number;
  effects: { statName: string; value: number }[];
}

const shopItems: ShopItem[] = [
  { id: 'food', name: 'Еда', icon: '🍔', price: 5, effects: [{ statName: 'hunger', value: -10 }] },
  { id: 'water', name: 'Вода', icon: '💧', price: 2, effects: [{ statName: 'hunger', value: -5 }] },
  { id: 'medicine', name: 'Аптечка', icon: '💊', price: 15, effects: [{ statName: 'health', value: 20 }] },
  { id: 'beer', name: 'Пиво', icon: '🍺', price: 3, effects: [{ statName: 'motivation', value: 10 }, { statName: 'health', value: -5 }] },
  { id: 'sleep_bag', name: 'Спальный мешок', icon: '🧳', price: 50, effects: [{ statName: 'health', value: 30 }, { statName: 'hygiene', value: 10 }] },
  { id: 'coffee', name: 'Кофе', icon: '☕', price: 4, effects: [{ statName: 'motivation', value: 15 }, { statName: 'hunger', value: -3 }] },
  { id: 'soap', name: 'Мыло', icon: '🧼', price: 3, effects: [{ statName: 'hygiene', value: 20 }] },
  { id: 'energy_drink', name: 'Энергетик', icon: '⚡', price: 6, effects: [{ statName: 'motivation', value: 25 }, { statName: 'health', value: -10 }] },
];

export default function ShopPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [boughtItems, setBoughtItems] = useState<string[]>([]);

  const buyItem = (item: ShopItem) => {
    if (state.money < item.price) {
      addLog(`❌ Не хватает денег! Нужно $${item.price}`);
      return;
    }

    const newState: Partial<GameState> = {
      money: state.money - item.price,
    };

    item.effects.forEach(effect => {
      const currentValue = (state as any)[effect.statName];
      if (typeof currentValue === 'number') {
        (newState as any)[effect.statName] = Math.max(0, Math.min(100, currentValue + effect.value));
      }
    });

    setGameState(newState);
    addLog(`✅ Купил ${item.name} за $${item.price}`);
    setBoughtItems([...boughtItems, item.id]);

    setTimeout(() => {
      setBoughtItems(prev => prev.filter(id => id !== item.id));
    }, 1000);
  };

  const categories = [
    { name: 'Еда & Напитки', items: shopItems.slice(0, 4) },
    { name: 'Здоровье', items: shopItems.slice(4, 6) },
    { name: 'Гигиена & Энергия', items: shopItems.slice(6) },
  ];

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Balance */}
      <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-4 rounded-lg border border-yellow-700">
        <div className="text-xs text-yellow-300 mb-1">💰 Баланс</div>
        <div className="text-2xl font-bold text-yellow-300">${Math.round(state.money)}</div>
      </div>

      {/* Shop Categories */}
      {categories.map(category => (
        <div key={category.name} className="space-y-2">
          <h3 className="font-semibold text-sm text-blue-300">{category.name}</h3>
          <div className="grid grid-cols-2 gap-2">
            {category.items.map(item => {
              const canBuy = state.money >= item.price;
              const justBought = boughtItems.includes(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => canBuy && buyItem(item)}
                  disabled={!canBuy}
                  className={`p-3 rounded-lg border transition ${
                    justBought
                      ? 'bg-green-600 border-green-500'
                      : canBuy
                        ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                        : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <div className="text-xs font-semibold mb-1">{item.name}</div>
                  <div className="text-xs text-yellow-300">${item.price}</div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Effects Info */}
      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-xs space-y-1">
        <h3 className="font-semibold text-gray-300 mb-2">📋 Эффекты предметов:</h3>
        <div className="space-y-1 text-gray-400">
          {shopItems.slice(0, 3).map(item => (
            <div key={item.id}>
              <span className="text-gray-300">{item.icon} {item.name}:</span> восстанавливает нужды
            </div>
          ))}
          <div>💊 Аптечка: восстанавливает здоровье</div>
          <div>🧳 Спальный мешок: лучший восстановитель</div>
        </div>
      </div>
    </div>
  );
}
