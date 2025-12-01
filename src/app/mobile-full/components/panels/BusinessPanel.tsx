'use client';

import { useState } from 'react';
import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { businessSectors } from '@/lib/game-data';

interface Competitor {
  id: string;
  name: string;
  capital: number;
  price: number;
  marketShare: number;
}

const sectors = Object.values(businessSectors).map(s => ({ 
  id: s.id, 
  name: s.name.split(' ')[0] === 'Розничная' ? '🛍️ Розница' : s.name.split(' ')[0] === 'Высокие' ? '💻 IT' : s.name.split(' ')[0] === 'Энергетика' ? '⚡ Энергетика' : s.name.split(' ')[0] === 'Коммунальные' ? '🚰 ЖКХ' : '🏭 ' + s.name,
  initialInvestment: s.initialInvestment 
}));

export default function BusinessPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [investAmount, setInvestAmount] = useState('10000');
  const [activeTab, setActiveTab] = useState<'overview' | 'competitors' | 'prices'>('overview');
  const [priceValue, setPriceValue] = useState(state.company?.price || 100);

  const createCompany = (sectorId: string) => {
    const sector = sectors.find(s => s.id === sectorId);
    if (!sector) return;
    
    const cost = sector.initialInvestment;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}, а у тебя $${Math.round(state.money)}`);
      return;
    }

    const competitors: Competitor[] = [
      { id: 'comp1', name: '🏪 ' + sector.name.split(' ')[0] + ' PRO', capital: cost * 0.8, price: 100, marketShare: 30 },
      { id: 'comp2', name: '⭐ Супер ' + sector.name.split(' ')[0], capital: cost * 0.6, price: 95, marketShare: 20 },
      { id: 'comp3', name: '💼 Бизнес ' + sector.name.split(' ')[0], capital: cost * 0.7, price: 110, marketShare: 25 },
    ];

    const company = {
      id: sectorId,
      name: sector.name,
      sector: sectorId,
      capital: cost,
      profit: 0,
      employees: 1,
      isIPO: false,
      price: 100,
      marketShare: 25,
      competitors: competitors,
      revenueHistory: [Math.random() * 5000 + 1000],
      netProfitHistory: [Math.random() * 1000 + 200],
    } as any;

    setGameState({
      company,
      money: state.money - cost,
    });
    addLog(`✅ Создал компанию: ${sector.name}! Инвестиция: $${cost}`);
  };

  const investInCompany = () => {
    if (!state.company) {
      addLog(`❌ Нет компании для инвестирования!`);
      return;
    }
    const amount = parseInt(investAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      addLog(`❌ Некорректная сумма!`);
      return;
    }
    if (state.money < amount) {
      addLog(`❌ Недостаточно денег! Нужно $${amount}, у тебя $${Math.round(state.money)}`);
      return;
    }

    const newCompany = {
      ...state.company,
      capital: state.company.capital + amount,
    } as any;

    setGameState({
      company: newCompany,
      money: state.money - amount,
    });
    addLog(`💰 Инвестировал $${amount} в компанию! Капитал: $${Math.round(newCompany.capital)}`);
  };

  const closeCompany = () => {
    if (!state.company) return;
    const proceeds = state.company.capital * 0.7; // 70% возврата
    setGameState({
      company: null,
      money: state.money + proceeds,
    });
    addLog(`📉 Закрыл компанию. Получил $${Math.round(proceeds)}`);
  };

  const collectProfit = () => {
    if (state.accumulatedProfit <= 0) return;
    setGameState({ 
      money: state.money + state.accumulatedProfit,
      accumulatedProfit: 0 
    });
    addLog(`💰 Получил прибыль: $${Math.round(state.accumulatedProfit)}`);
  };

  const changePrice = (newPrice: number) => {
    setPriceValue(newPrice);
    if (!state.company) return;
    
    const newCompany = { ...state.company, price: newPrice } as any;
    setGameState({ company: newCompany });
    
    // Логирование воздействия цены на долю рынка
    const priceEffect = newPrice < 80 ? 'выросла' : newPrice > 120 ? 'упала' : 'осталась';
    addLog(`💵 Установил цену товара: $${newPrice} (доля рынка ${priceEffect})`);
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Tabs */}
      {state.company && (
        <div className="flex gap-2 mb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            📊 Компания
          </button>
          <button
            onClick={() => setActiveTab('competitors')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'competitors' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            ⚔️ Конкуренты
          </button>
          <button
            onClick={() => setActiveTab('prices')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'prices' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            💵 Цены
          </button>
        </div>
      )}

      {/* Company Info */}
      {state.company && activeTab === 'overview' && (
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 rounded-lg border border-blue-700 space-y-3">
          <div className="text-sm font-semibold mb-2">💼 {state.company.name}</div>
          <div className="space-y-1 text-xs text-gray-300">
            <div>Капитал: <span className="font-bold text-yellow-300">${Math.round(state.company.capital)}</span></div>
            <div>Дневная прибыль: <span className="font-bold text-green-300">${Math.round(state.company.capital * 0.05)}</span></div>
            <div>Накоплено: <span className="font-bold text-orange-300">${Math.round(state.accumulatedProfit)}</span></div>
          </div>
          <div className="space-y-2">
            <button
              onClick={collectProfit}
              disabled={state.accumulatedProfit <= 0}
              className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-700 text-white py-2 rounded text-sm font-semibold transition"
            >
              💵 Получить прибыль
            </button>
            <div className="space-y-2">
              <div className="text-xs text-gray-300">
                💰 У тебя: ${Math.round(state.money)}
              </div>
              <input
                type="number"
                value={investAmount}
                onChange={(e) => setInvestAmount(e.target.value)}
                min="1"
                max={Math.round(state.money)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm placeholder-gray-400"
                placeholder="Сумма инвестирования"
              />
              <button
                onClick={() => investInCompany()}
                disabled={state.money < (parseInt(investAmount, 10) || 0)}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white py-2 rounded text-sm font-semibold transition"
              >
                💸 Инвестировать
              </button>
            </div>
            <button
              onClick={closeCompany}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded text-sm font-semibold transition"
            >
              🚪 Закрыть компанию
            </button>
          </div>
        </div>
      )}

      {/* Create Company */}
      {/* Prices Tab */}
      {state.company && activeTab === 'prices' && (
        <div className="space-y-3">
          <div className="bg-green-900/30 p-3 rounded border border-green-700">
            <div className="font-semibold mb-3">💵 Система установки цены</div>
            
            <div className="space-y-2">
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-gray-300">Текущая цена товара:</span>
                  <span className="font-bold text-yellow-300 text-sm">${priceValue}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={priceValue}
                  onChange={(e) => changePrice(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>$50 (низко)</span>
                  <span>$200 (высоко)</span>
                </div>
              </div>

              <div className="mt-4 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs space-y-1">
                <div className="font-semibold">📈 Динамическая доля рынка:</div>
                <div className="text-gray-300">
                  {priceValue < 90 && '✅ НИЗКАЯ ЦЕНА: 35% доля рынка (много покупателей!)'}
                  {priceValue >= 90 && priceValue <= 110 && '⚖️ ОПТИМАЛЬНАЯ: 25% доля рынка (баланс!)'}
                  {priceValue > 110 && '⚠️ ВЫСОКАЯ ЦЕНА: 15% доля рынка (мало покупателей)'}
                </div>
                <div className="text-yellow-300 mt-2">
                  Расчет прибыли:
                  <div className="text-xs text-gray-400">капитал × 0.05 × цена × доля_рынка</div>
                </div>
              </div>

              <div className="mt-3 p-2 bg-red-900/30 rounded border border-red-700 text-xs">
                <div className="font-semibold mb-1">⚔️ Конкуренты:</div>
                <div className="text-gray-300">
                  {state.company.competitors && state.company.competitors.map((c: any) => (
                    <div key={c.id} className="flex justify-between text-xs">
                      <span>{c.name}</span>
                      <span className="text-yellow-300">${c.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Competitors Tab */}
      {state.company && activeTab === 'competitors' && (
        <div className="space-y-2">
          <div className="bg-red-900/30 p-3 rounded border border-red-700 text-xs">
            <div className="font-semibold mb-2">⚔️ Конкуренты на рынке:</div>
            {(state.company.competitors || []).map((comp: any) => (
              <div key={comp.id} className="mb-2 p-2 bg-gray-800 rounded text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold">{comp.name}</span>
                  <span className="text-yellow-300">${Math.round(comp.capital)}</span>
                </div>
                <div className="text-gray-400 text-xs mt-1">
                  Цена: ${comp.price} | Доля рынка: {comp.marketShare}%
                </div>
                <div className="w-full bg-gray-700 rounded-full h-1 mt-1">
                  <div
                    className="bg-red-500 h-1 rounded-full"
                    style={{ width: `${Math.min(comp.marketShare, 100)}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div>🏢 Твоя компания:</div>
              <div className="text-yellow-300">Капитал: ${Math.round(state.company.capital)}</div>
              <div className="text-blue-300">Цена товара: ${state.company.price || 100}</div>
              <div className="text-green-300">Доля рынка: {state.company.marketShare || 25}%</div>
            </div>
          </div>
        </div>
      )}

      {!state.company && activeTab !== 'competitors' && (
        <div>
          <div className="text-sm font-semibold mb-2">🏢 Создать компанию:</div>
          <div className="space-y-2">
            {sectors.map(sector => (
              <button
                key={sector.id}
                onClick={() => createCompany(sector.id)}
                disabled={state.money < sector.initialInvestment}
                className={`w-full p-3 rounded-lg border text-left transition ${
                  state.money >= sector.initialInvestment
                    ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer'
                    : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div className="font-semibold text-sm">{sector.name}</div>
                  <div className="text-yellow-300 font-bold">${sector.initialInvestment / 1000}k</div>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {state.money >= sector.initialInvestment ? '✓ Можешь создать' : '✗ Недостаточно денег'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Business Info */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold text-white mb-1">ℹ️ Бизнес</div>
        <div className="space-y-1">
          <div>🏢 Создавай свои компании и зарабатывай!</div>
          <div>💰 Твой капитал растёт каждый день</div>
          <div>📈 Инвестируй в развитие</div>
        </div>
      </div>
    </div>
  );
}
