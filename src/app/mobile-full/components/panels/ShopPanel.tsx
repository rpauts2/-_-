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
  buy_newspaper: '📰',
  buy_phone: '📱',
  buy_passport: '📄',
  buy_diploma: '🎓',
  buy_knife: '🔪',
  buy_gun: '🔫',
  buy_ak47: '🪖',
  buy_car: '🚗',
  buy_helicopter: '🚁',
  rent_hostel: '🏠',
  rent_apartment: '🏢',
  buy_apartment: '🏡',
  rent_office: '🏗️',
  buy_office: '🏢',
  hire_personal_chef: '👨‍🍳',
  hire_gym_trainer: '💪',
  hire_insurance_agent: '📋',
  buy_book: '📚',
  take_online_course: '💻',
};

export default function ShopPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [boughtItems, setBoughtItems] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'quick' | 'complex'>('quick');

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

  // Покупка сложных товаров из game-data
  const shopActions = actions.filter(a => a.category === 'shop');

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

  const complexCategories = [
    { id: 'tools', name: '📖 Документы & Образование', emoji: '📖' },
    { id: 'black_market', name: '🔪 Оружие & Чёрный рынок', emoji: '🔪' },
    { id: 'real_estate', name: '🏠 Недвижимость & Транспорт', emoji: '🏠' },
  ];

  return (
    <div className="overflow-y-auto h-full p-3 flex flex-col space-y-3">
      {/* Balance */}
      <div className="bg-gradient-to-r from-yellow-900 to-yellow-800 p-4 rounded-lg border border-yellow-700 sticky top-0 z-10">
        <div className="text-xs text-yellow-300 mb-1">💰 Баланс</div>
        <div className="text-2xl font-bold text-yellow-300">${Math.round(state.money)}</div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 sticky top-20 z-10 bg-gray-950 p-2 rounded-lg border border-gray-800">
        <button
          onClick={() => setActiveTab('quick')}
          className={`flex-1 py-2 px-3 rounded font-semibold text-sm transition ${
            activeTab === 'quick'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          🛍️ Быстрое
        </button>
        <button
          onClick={() => setActiveTab('complex')}
          className={`flex-1 py-2 px-3 rounded font-semibold text-sm transition ${
            activeTab === 'complex'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          💎 Товары
        </button>
      </div>

      {/* Quick Shop */}
      {activeTab === 'quick' && (
        <div className="space-y-3">
          <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-800">
            <h3 className="font-semibold text-sm text-blue-300 mb-3">🛍️ Быстрая покупка (восстанавливают нужды)</h3>
            <div className="grid grid-cols-2 gap-2">
              {simpleItems.map(item => {
                const dynamicPrice = getDynamicPrice(item.price);
                const canBuy = state.money >= dynamicPrice;
                const justBought = boughtItems.includes(item.id);

                return (
                  <button
                    key={item.id}
                    onClick={() => canBuy && buySimpleItem(item)}
                    disabled={!canBuy}
                    className={`p-3 rounded-lg border transition relative ${
                      justBought
                        ? 'bg-green-600 border-green-500'
                        : canBuy
                        ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                        : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-2xl mb-1">{item.icon}</div>
                    <div className="text-xs font-semibold mb-1">{item.name}</div>
                    <div className="text-xs text-yellow-300">${dynamicPrice}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Complex Shop */}
      {activeTab === 'complex' && (
        <div className="space-y-3">
          {complexCategories.map(category => {
            const categoryItems = shopActions.filter(a => a.subCategory === category.id);
            if (categoryItems.length === 0) return null;

            return (
              <div key={category.id} className="bg-purple-900/30 p-3 rounded-lg border border-purple-800">
                <h3 className="font-semibold text-sm text-purple-300 mb-3">{category.name}</h3>
                <div className="grid grid-cols-2 gap-2">
                  {categoryItems.map(action => {
                    const dynamicPrice = getDynamicPrice(action.cost);
                    const canBuy = action.requirementsMet(state) && state.money >= dynamicPrice;
                    const justBought = boughtItems.includes(action.id);
                    const hasDiscount = dynamicPrice < action.cost;
                    const isEquipped = action.isEquipped?.(state);

                    return (
                      <button
                        key={action.id}
                        onClick={() => canBuy && buyShopAction(action)}
                        disabled={!canBuy}
                        className={`p-3 rounded-lg border transition relative ${
                          justBought
                            ? 'bg-green-600 border-green-500'
                            : canBuy
                            ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 cursor-pointer'
                            : 'bg-gray-800 border-gray-700 opacity-50 cursor-not-allowed'
                        }`}
                      >
                        {hasDiscount && <div className="absolute top-1 right-1 text-xs bg-green-600 px-1 rounded">-{Math.round((action.cost - dynamicPrice) / action.cost * 100)}%</div>}
                        <div className="text-2xl mb-1">{shopItemIcons[action.id] || '📦'}</div>
                        <div className="text-xs font-semibold mb-1 line-clamp-2">{action.name}</div>
                        <div className="text-xs text-gray-400 mb-2 line-clamp-1">{action.description}</div>
                        <div className="text-xs text-yellow-300 font-bold">
                          ${dynamicPrice} {isEquipped && '✅'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Help Text */}
      <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 text-xs space-y-1 mt-auto">
        <div className="text-gray-300 font-semibold">💡 Подсказка:</div>
        <div className="text-gray-400 space-y-1">
          <div>🛍️ <span className="text-gray-300">Быстрое:</span> товары которые восстанавливают нужды</div>
          <div>💎 <span className="text-gray-300">Товары:</span> важные предметы для развития</div>
          <div>✅ <span className="text-gray-300">Значок:</span> уже есть в инвентаре</div>
          <div>💰 <span className="text-gray-300">Цены:</span> зависят от твоего статуса</div>
        </div>
      </div>
    </div>
  );
}
