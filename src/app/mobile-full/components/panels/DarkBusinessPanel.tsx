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
            <p>💼 Требуется: встреча с уличным торговцем (случайное событие)</p>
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

    // РАНДОМНЫЕ СОБЫТИЯ при продаже
    const eventChance = Math.random();
    let profit = 0;
    let message = '';

    const pricePerUnit = selectedType === 'drugs' ? state.drugPrice : state.weaponPrice;
    const baseProfit = Math.round(pricePerUnit * amount * 1.5);

    // 10% шанс полиции ловит
    if (eventChance < 0.1) {
      profit = 0;
      message = `💥 БЕДА! Полиция перехватила товар! Потеря $${baseProfit}! Риск: +10%`;
      setGameState({
        darkBusinessInventory: state.darkBusinessInventory - amount,
        darkBusinessLastPoliceBust: state.day,
        darkBusinessCompetitorRisk: Math.min(100, state.darkBusinessCompetitorRisk + 10),
      });
    }
    // 20% шанс конкуренты портят сделку (меньше денег)
    else if (eventChance < 0.3) {
      profit = Math.round(baseProfit * (0.3 + Math.random() * 0.5)); // 30-80% от ожидаемого
      message = `⚠️ Конкуренты нарушили сделку! Получил только $${profit} (было бы $${baseProfit})`;
      setGameState({
        money: state.money + profit,
        darkBusinessInventory: state.darkBusinessInventory - amount,
        darkBusinessCompetitorRisk: Math.min(100, state.darkBusinessCompetitorRisk + 5),
      });
    }
    // 70% нормальная продажа
    else {
      profit = baseProfit;
      message = `✅ Продал ${amount} единиц за $${profit}`;
      setGameState({
        money: state.money + profit,
        darkBusinessInventory: state.darkBusinessInventory - amount,
        darkBusinessLastSaleRisk: state.day,
      });
    }

    addLog(message);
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

    // 25% шанс что курьер мусор (берет деньги но ничего не делает)
    const courierQuality = Math.random();
    const isBadRunner = courierQuality < 0.25;

    if (isBadRunner) {
      addLog(`❌ Этот парень оказался аферистом! Деньги потеряны! (25% шанс при найме)`);
      setGameState({
        money: state.money - cost,
      });
    } else {
      addLog(`✅ Нанял честного курьера! Теперь доставляет товар автоматически.`);
      setGameState({
        money: state.money - cost,
        darkBusinessCouriers: state.darkBusinessCouriers + 1,
      });
    }
  };

  const pauseBusiness = () => {
    setGameState({
      isDarkBusinessPaused: !state.isDarkBusinessPaused,
    });
    addLog(`${!state.isDarkBusinessPaused ? '⏸️ Деятельность приостановлена' : '▶️ Деятельность возобновлена'}`);
  };

  const profitPerDay = state.darkBusinessInventory * (selectedType === 'drugs' ? Math.round(state.drugPrice * 0.3) : Math.round(state.weaponPrice * 0.3));
  const daysFromBust = state.day - state.darkBusinessLastPoliceBust;
  const policeRisk = daysFromBust < 5 ? 30 : daysFromBust < 10 ? 15 : 5;

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Status */}
      <div className="bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-lg border border-red-700">
        <div className="text-sm font-semibold text-red-300 mb-2">🌑 Теневой бизнес</div>
        <div className="space-y-1 text-xs text-gray-300">
          <div>Тип: <span className="font-bold text-orange-300">{selectedType ? (selectedType === 'drugs' ? '💊 Наркотики' : '🔫 Оружие') : 'Не выбран'}</span></div>
          <div>Товар: <span className="font-bold text-yellow-300">{state.darkBusinessInventory} единиц</span></div>
          <div>Курьеры: <span className="font-bold text-blue-300">{state.darkBusinessCouriers}/5</span></div>
          <div>Статус: <span className={`font-bold ${state.isDarkBusinessPaused ? 'text-red-400' : 'text-green-400'}`}>{state.isDarkBusinessPaused ? '⏸️ Приостановлена' : '▶️ Активна'}</span></div>
          <div>Риск полиции: <span className={`font-bold ${policeRisk > 20 ? 'text-red-400' : policeRisk > 10 ? 'text-yellow-400' : 'text-green-400'}`}>{policeRisk}%</span></div>
          <div>Конкуренты: <span className={`font-bold ${state.darkBusinessCompetitorRisk > 50 ? 'text-red-400' : 'text-yellow-400'}`}>{Math.min(100, state.darkBusinessCompetitorRisk)}%</span></div>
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
          <div className="text-xs font-semibold">💰 Торговля товаром:</div>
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
              ➖ Продать 1 (⚠️ РИСК!)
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
        <div className="text-xs text-gray-400 mb-2">Каждый курьер продает товар автоматически. ВНИМАНИЕ: 25% шанс что это аферист!</div>
        <button
          onClick={hireRunner}
          disabled={state.darkBusinessCouriers >= 5 || state.money < 200}
          className="w-full p-2 bg-blue-700 hover:bg-blue-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
        >
          💼 Нанять курьера ($200) ⚠️ РИСК!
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

      {/* Warnings */}
      <div className="bg-red-900/30 p-3 rounded-lg border border-red-700 text-xs text-red-200 space-y-2">
        <div className="font-semibold">⚠️ ОПАСНО!</div>
        <div>🚨 Полиция может перехватить товар (10% при продаже)</div>
        <div>👥 Конкуренты нарушат сделку (20% меньше денег)</div>
        <div>💼 Курьеры могут быть аферистами (25% при найме)</div>
        <div>💥 Один арест = потеря всех денег!</div>
        <div>💰 Но заработки в 10x выше чем легальный бизнес</div>
        <div className="mt-2 pt-2 border-t border-red-600">
          Риск полиции: {policeRisk}% | Угроза конкурентов: {Math.min(100, state.darkBusinessCompetitorRisk)}%
        </div>
      </div>
    </div>
  );
}
