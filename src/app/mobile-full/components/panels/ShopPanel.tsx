'use client';

import type { GameState, GameAction } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';
import { actions } from '@/lib/game-data';

export default function ShopPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [boughtItems, setBoughtItems] = useState<string[]>([]);

  // Динамические цены
  const getDynamicPrice = (basePrice: number) => {
    let multiplier = 1;
    if (state.money < 100) multiplier = 0.7;
    if (state.money > 10000) multiplier = 1.3;
    if (state.hasDarkBusiness) multiplier *= 0.8;
    if (state.hasJob) multiplier *= 0.95;
    return Math.round(basePrice * multiplier);
  };

  const shopActions = actions.filter(a => a.category === 'shop');

  const categories = [
    { id: 'tools', name: '📖 Документы & Образование', emoji: '📖' },
    { id: 'black_market', name: '🔪 Оружие & Чёрный рынок', emoji: '🔪' },
    { id: 'real_estate', name: '🏠 Недвижимость & Транспорт', emoji: '🏠' },
  ];

  const buyItem = (action: GameAction) => {
    if (!action.requirementsMet(state)) {
      addLog(`❌ Не соответствуешь требованиям!`);
      return;
    }

    const dynamicPrice = getDynamicPrice(action.cost);
    if (state.money < dynamicPrice) {
      addLog(`❌ Не хватает денег! Нужно $${dynamicPrice}`);
      return;
    }

    try {
      const result = action.execute(state, action);
      const newState = { ...result.newState, money: (result.newState.money ?? state.money) - dynamicPrice };
      setGameState(newState);
      addLog(`✅ ${result.log}`);
      setBoughtItems([...boughtItems, action.id]);
      setTimeout(() => setBoughtItems(prev => prev.filter(id => id !== action.id)), 1000);
    } catch (e) {
      addLog('⚠️ Ошибка при покупке');
    }
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Balance */}
      <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-4 rounded-lg border border-yellow-700">
        <div className="text-xs text-yellow-300 mb-1">💰 Баланс</div>
        <div className="text-2xl font-bold text-yellow-300">${Math.round(state.money)}</div>
      </div>

      {/* Shop Categories */}
      {categories.map(category => {
        const categoryItems = shopActions.filter(a => a.subCategory === category.id);
        if (categoryItems.length === 0) return null;

        return (
          <div key={category.id} className="space-y-2">
            <h3 className="font-semibold text-sm text-blue-300">{category.name}</h3>
            <div className="space-y-2">
              {categoryItems.map(action => {
                const dynamicPrice = getDynamicPrice(action.cost);
                const canBuy = action.requirementsMet(state) && state.money >= dynamicPrice;
                const justBought = boughtItems.includes(action.id);
                const hasDiscount = dynamicPrice < action.cost;
                const isEquipped = action.isEquipped?.(state);

                return (
                  <button
                    key={action.id}
                    onClick={() => canBuy && buyItem(action)}
                    disabled={!canBuy}
                    className={`w-full p-3 rounded-lg border transition text-left ${
                      justBought
                        ? 'bg-green-600 border-green-500'
                        : canBuy
                        ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                        : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-semibold text-sm">{action.name} {isEquipped ? '✅' : ''}</div>
                      <div className="text-lg font-bold text-yellow-300">
                        ${dynamicPrice}
                        {hasDiscount && <span className="text-xs text-green-300 ml-2">-{Math.round((action.cost - dynamicPrice) / action.cost * 100)}%</span>}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">{action.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs space-y-1">
        <div className="text-gray-300 font-semibold">💡 Подсказка:</div>
        <div className="text-gray-400">
          • Цены меняются в зависимости от твоего статуса<br/>
          • ✅ значит что ты уже имеешь этот предмет<br/>
          • Требования должны быть выполнены чтобы купить
        </div>
      </div>
    </div>
  );
}
