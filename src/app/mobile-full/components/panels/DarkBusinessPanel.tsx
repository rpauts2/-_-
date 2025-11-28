'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';

export default function DarkBusinessPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [selectedType, setSelectedType] = useState<'drugs' | 'weapons' | null>(state.darkBusinessType === 'none' ? null : (state.darkBusinessType as 'drugs' | 'weapons'));

  if (!state.hasDarkBusiness) {
    return (
      <div className="overflow-y-auto h-full p-4 space-y-3">
        <div className="bg-red-900/30 p-4 rounded-lg border border-red-700">
          <div className="text-sm font-semibold text-red-300 mb-2">🌑 Теневой бизнес</div>
          <div className="text-xs text-gray-300 space-y-2">
            <p>Теневой бизнес недоступен.</p>
            <p>💼 Требуется: слушать предложение коллеги (после устройства на работу)</p>
          </div>
        </div>
      </div>
    );
  }

  const buyInventory = (type: 'drugs' | 'weapons', amount: number) => {
    const pricePerUnit = type === 'drugs' ? state.drugPrice : state.weaponPrice;
    const totalCost = pricePerUnit * amount;

    if (state.money < totalCost) {
      addLog(`❌ Недостаточно денег! Нужно $${totalCost}, а у вас $${Math.round(state.money)}`);
      return;
    }

    if (!selectedType) {
      addLog('❌ Сначала выберите тип бизнеса!');
      return;
    }

    setGameState({
      money: state.money - totalCost,
      darkBusinessInventory: state.darkBusinessInventory + amount,
      darkBusinessType: selectedType,
    });
    addLog(`✅ Закупил ${amount} единиц ${type === 'drugs' ? 'наркотиков' : 'оружия'} за $${totalCost}`);
  };

  const sellInventory = (amount: number) => {
    if (state.darkBusinessInventory < amount) {
      addLog(`❌ Недостаточно товара! Есть только ${state.darkBusinessInventory}`);
      return;
    }

    if (!selectedType) {
      addLog('❌ Сначала выберите тип бизнеса!');
      return;
    }

    const pricePerUnit = selectedType === 'drugs' ? state.drugPrice : state.weaponPrice;
    const profit = Math.round(pricePerUnit * amount * 1.5); // 50% маржа

    setGameState({
      money: state.money + profit,
      darkBusinessInventory: state.darkBusinessInventory - amount,
    });
    addLog(`✅ Продал ${amount} единиц за $${profit} (маржа 50%)`);
  };

  const hireRunner = () => {
    const cost = 200;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}`);
      return;
    }

    if (state.darkBusinessCouriers >= 5) {
      addLog('❌ Максимум 5 курьеров!');
      return;
    }

    setGameState({
      money: state.money - cost,
      darkBusinessCouriers: state.darkBusinessCouriers + 1,
    });
    addLog(`✅ Нанял курьера! Теперь они доставляют товар автоматически.`);
  };

  const pauseBusiness = () => {
    setGameState({
      isDarkBusinessPaused: !state.isDarkBusinessPaused,
    });
    addLog(`${!state.isDarkBusinessPaused ? '⏸️ Деятельность приостановлена' : '▶️ Деятельность возобновлена'}`);
  };

  const profitPerDay = state.darkBusinessInventory * (selectedType === 'drugs' ? Math.round(state.drugPrice * 0.3) : Math.round(state.weaponPrice * 0.3));

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Status */}
      <div className="bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-lg border border-red-700">
        <div className="text-sm font-semibold text-red-300 mb-2">🌑 Теневой бизнес</div>
        <div className="space-y-1 text-xs text-gray-300">
          <div>Тип: <span className="font-bold text-orange-300">{selectedType ? (selectedType === 'drugs' ? '💊 Наркотики' : '🔫 Оружие') : 'Не выбран'}</span></div>
          <div>Товар: <span className="font-bold text-yellow-300">{state.darkBusinessInventory} единиц</span></div>
          <div>Курьеры: <span className="font-bold text-blue-300">{state.darkBusinessCouriers}/5</span></div>
          <div>Прибыль/день: <span className="font-bold text-green-300">${profitPerDay}</span></div>
          <div>Статус: <span className={`font-bold ${state.isDarkBusinessPaused ? 'text-red-400' : 'text-green-400'}`}>{state.isDarkBusinessPaused ? '⏸️ Приостановлена' : '▶️ Активна'}</span></div>
        </div>
      </div>

      {/* Type Selection */}
      <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 space-y-2">
        <div className="text-xs font-semibold">Выбрать тип бизнеса:</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setSelectedType('drugs')}
            className={`p-2 rounded-lg border transition text-xs font-semibold ${
              selectedType === 'drugs'
                ? 'bg-purple-600 border-purple-500 text-white'
                : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
            }`}
          >
            💊 Наркотики (${state.drugPrice}/шт)
          </button>
          <button
            onClick={() => setSelectedType('weapons')}
            className={`p-2 rounded-lg border transition text-xs font-semibold ${
              selectedType === 'weapons'
                ? 'bg-red-600 border-red-500 text-white'
                : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
            }`}
          >
            🔫 Оружие (${state.weaponPrice}/шт)
          </button>
        </div>
      </div>

      {/* Buy/Sell */}
      {selectedType && (
        <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 space-y-2">
          <div className="text-xs font-semibold">Торговля товаром:</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => buyInventory(selectedType, 1)}
              className="p-2 bg-green-700 hover:bg-green-600 text-white rounded text-xs font-semibold transition"
            >
              ➕ Купить 1
            </button>
            <button
              onClick={() => buyInventory(selectedType, 5)}
              className="p-2 bg-green-700 hover:bg-green-600 text-white rounded text-xs font-semibold transition"
            >
              ➕ Купить 5
            </button>
            <button
              onClick={() => sellInventory(1)}
              disabled={state.darkBusinessInventory < 1}
              className="p-2 bg-orange-700 hover:bg-orange-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              ➖ Продать 1
            </button>
            <button
              onClick={() => sellInventory(Math.floor(state.darkBusinessInventory / 2))}
              disabled={state.darkBusinessInventory < 1}
              className="p-2 bg-orange-700 hover:bg-orange-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              ➖ Продать половину
            </button>
          </div>
        </div>
      )}

      {/* Runners */}
      <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 space-y-2">
        <div className="text-xs font-semibold">👥 Курьеры (автопродажа товара)</div>
        <div className="text-xs text-gray-400 mb-2">Каждый курьер продает товар и приносит прибыль автоматически. Мкс 5.</div>
        <button
          onClick={hireRunner}
          disabled={state.darkBusinessCouriers >= 5}
          className="w-full p-2 bg-blue-700 hover:bg-blue-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
        >
          💼 Нанять курьера ($200)
        </button>
      </div>

      {/* Control */}
      <div className="space-y-2">
        <button
          onClick={pauseBusiness}
          className={`w-full p-3 rounded-lg font-semibold text-sm transition ${
            state.isDarkBusinessPaused
              ? 'bg-green-700 hover:bg-green-600 text-white'
              : 'bg-yellow-700 hover:bg-yellow-600 text-white'
          }`}
        >
          {state.isDarkBusinessPaused ? '▶️ Возобновить' : '⏸️ Приостановить'}
        </button>
      </div>

      {/* Info */}
      <div className="bg-red-900/30 p-3 rounded-lg border border-red-700 text-xs text-red-200">
        <div className="font-semibold mb-1">⚠️ Опасно!</div>
        <div className="space-y-1">
          <div>🚨 Полиция может начать охоту</div>
          <div>💰 Но прибыль в 10 раз выше чем легальный бизнес</div>
          <div>👮 Риск: арест, конфискация товара, потеря денег</div>
        </div>
      </div>
    </div>
  );
}
