'use client';

import type { GameState, GameAction } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';
import { actions } from '@/lib/game-data';

interface SimpleItem {
  id: string;
  name: string;
  icon: string;
  price: number;
  effects: { statName: string; value: number }[];
}

const simpleItems: SimpleItem[] = [
  { id: 'food', name: 'Еда', icon: '🍔', price: 5, effects: [{ statName: 'hunger', value: -10 }] },
  { id: 'water', name: 'Вода', icon: '💧', price: 2, effects: [{ statName: 'hunger', value: -5 }] },
  { id: 'medicine', name: 'Аптечка', icon: '💊', price: 15, effects: [{ statName: 'health', value: 20 }] },
  { id: 'beer', name: 'Пиво', icon: '🍺', price: 3, effects: [{ statName: 'motivation', value: 10 }, { statName: 'health', value: -5 }] },
  { id: 'sleep_bag', name: 'Спальный мешок', icon: '🧳', price: 50, effects: [{ statName: 'health', value: 30 }, { statName: 'hygiene', value: 10 }] },
  { id: 'coffee', name: 'Кофе', icon: '☕', price: 4, effects: [{ statName: 'motivation', value: 15 }, { statName: 'hunger', value: -3 }] },
  { id: 'soap', name: 'Мыло', icon: '🧼', price: 3, effects: [{ statName: 'hygiene', value: 20 }] },
  { id: 'energy_drink', name: 'Энергетик', icon: '⚡', price: 6, effects: [{ statName: 'motivation', value: 25 }, { statName: 'health', value: -10 }] },
];

// Иконки для товаров
const shopItemIcons: Record<string, string> = {
  buy_newspaper: '📰', buy_phone: '📱', buy_passport: '📄', buy_diploma: '🎓',
  buy_knife: '🔪', buy_gun: '🔫', buy_car: '🚗', rent_hostel: '🏠',
  rent_apartment: '🏢', buy_apartment: '🏡', rent_office: '🏗️', buy_office: '🏢',
  hire_personal_chef: '👨‍🍳', buy_gym_membership: '💪', buy_full_insurance: '🏥',
  read_book: '📚', study_programming: '💻',
};

export default function ShopPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [boughtItems, setBoughtItems] = useState<string[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('quick');

  // Динамические цены
  const getDynamicPrice = (basePrice: number) => {
    let multiplier = 1;
    if (state.money < 100) multiplier = 0.7;
    if (state.money > 10000) multiplier = 1.3;
    if (state.hasDarkBusiness) multiplier *= 0.8;
    if (state.hasJob) multiplier *= 0.95;
    return Math.round(basePrice * multiplier);
  };

  // Покупка простых товаров
  const buySimpleItem = (item: SimpleItem) => {
    const dynamicPrice = getDynamicPrice(item.price);
    if (state.money < dynamicPrice) {
      addLog(`❌ Не хватает денег! Нужно $${dynamicPrice}`);
      return;
    }

    const newState: Partial<GameState> = {
      money: state.money - dynamicPrice,
    };

    item.effects.forEach(effect => {
      const currentValue = (state as any)[effect.statName];
      if (typeof currentValue === 'number') {
        (newState as any)[effect.statName] = Math.max(0, Math.min(100, currentValue + effect.value));
      }
    });

    setGameState(newState);
    const discount = dynamicPrice < item.price ? ` (-${item.price - dynamicPrice})` : '';
    addLog(`✅ Купил ${item.name} за $${dynamicPrice}${discount}`);
    setBoughtItems([...boughtItems, item.id]);
    setTimeout(() => setBoughtItems(prev => prev.filter(id => id !== item.id)), 1000);
  };

  const buyShopAction = (action: GameAction) => {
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

  const shopActions = actions.filter(a => a.category === 'shop');

  const categories = [
    { id: 'quick', name: '🛍️ Быстрые (Восстановление)', icon: '🛍️', items: 'quick' },
    { id: 'tools', name: '📖 Документы', icon: '📖', items: 'tools' },
    { id: 'black_market', name: '🔪 Оружие', icon: '🔪', items: 'black_market' },
    { id: 'real_estate', name: '🏠 Недвижимость', icon: '🏠', items: 'real_estate' },
  ];

  const getItemsForCategory = (catId: string) => {
    if (catId === 'quick') return simpleItems;
    return shopActions.filter(a => a.subCategory === catId);
  };

  return (
    <div className="overflow-y-auto h-full flex flex-col">
      {/* Header с балансом */}
      <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-3 border-b border-yellow-700 sticky top-0 z-10">
        <div className="text-xs text-yellow-300">💰 Баланс</div>
        <div className="text-2xl font-bold text-yellow-300">${Math.round(state.money)}</div>
      </div>

      {/* Категории */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {categories.map(category => {
          const items = getItemsForCategory(category.items);
          if (items.length === 0) return null;
          const isExpanded = expandedCategory === category.id;

          return (
            <div key={category.id}>
              {/* Заголовок категории */}
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
                className={`w-full p-2.5 rounded-lg border transition flex items-center justify-between ${
                  isExpanded
                    ? 'bg-blue-600 border-blue-500'
                    : 'bg-gray-700 hover:bg-gray-600 border-gray-600'
                }`}
              >
                <span className="font-semibold text-sm">{category.name}</span>
                <span className="text-xs bg-black/30 px-2 py-1 rounded">{items.length}</span>
              </button>

              {/* Товары */}
              {isExpanded && (
                <div className="mt-2 space-y-1.5 pl-1">
                  {category.items === 'quick'
                    ? simpleItems.map(item => {
                        const dynamicPrice = getDynamicPrice(item.price);
                        const canBuy = state.money >= dynamicPrice;
                        const justBought = boughtItems.includes(item.id);

                        return (
                          <button
                            key={item.id}
                            onClick={() => canBuy && buySimpleItem(item)}
                            disabled={!canBuy}
                            className={`w-full p-2 rounded-lg border text-left transition ${
                              justBought
                                ? 'bg-green-600 border-green-500'
                                : canBuy
                                ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                                : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex gap-2 flex-1">
                                <span className="text-lg">{item.icon}</span>
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-xs">{item.name}</div>
                                  <div className="text-xs text-gray-300 line-clamp-1">
                                    {item.effects.map(e => `${e.statName} ${e.value > 0 ? '+' : ''}${e.value}`).join(', ')}
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs font-bold text-yellow-300 ml-2">${dynamicPrice}</div>
                            </div>
                          </button>
                        );
                      })
                    : shopActions
                        .filter(a => a.subCategory === category.items)
                        .map(action => {
                          const dynamicPrice = getDynamicPrice(action.cost);
                          const canBuy = action.requirementsMet(state) && state.money >= dynamicPrice;
                          const justBought = boughtItems.includes(action.id);
                          const isEquipped = action.isEquipped?.(state);

                          return (
                            <button
                              key={action.id}
                              onClick={() => canBuy && buyShopAction(action)}
                              disabled={!canBuy}
                              className={`w-full p-2 rounded-lg border text-left transition ${
                                justBought
                                  ? 'bg-green-600 border-green-500'
                                  : canBuy
                                  ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                                  : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                              }`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex gap-2 flex-1 min-w-0">
                                  <span className="text-lg flex-shrink-0">{shopItemIcons[action.id] || '📦'}</span>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-xs flex items-center gap-1">
                                      {action.name}
                                      {isEquipped && <span className="text-green-400">✅</span>}
                                    </div>
                                    <div className="text-xs text-gray-300 line-clamp-1">{action.description}</div>
                                  </div>
                                </div>
                                <div className="text-xs font-bold text-yellow-300 ml-2">${dynamicPrice}</div>
                              </div>
                            </button>
                          );
                        })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
