'use client';

import { useState } from 'react';
import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { businessSectors } from '@/lib/game-data';

const sectors = Object.values(businessSectors).map(s => ({ 
  id: s.id, 
  name: s.name.split(' ')[0] === 'Розничная' ? '🛍️ Розница' : s.name.split(' ')[0] === 'Высокие' ? '💻 IT' : s.name.split(' ')[0] === 'Энергетика' ? '⚡ Энергетика' : s.name.split(' ')[0] === 'Коммунальные' ? '🚰 ЖКХ' : '🏭 ' + s.name,
  initialInvestment: s.initialInvestment 
}));

export default function BusinessPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [investAmount, setInvestAmount] = useState('10000');

  const createCompany = (sectorId: string) => {
    const sector = sectors.find(s => s.id === sectorId);
    if (!sector) return;
    
    const cost = sector.initialInvestment;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}, а у тебя $${Math.round(state.money)}`);
      return;
    }

    const company = {
      id: sectorId,
      name: sector.name,
      sector: sectorId,
      capital: cost,
      profit: 0,
      employees: 1,
      isIPO: false,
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

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Company Info */}
      {state.company && (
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
                onClick={investInCompany}
                disabled={state.money < parseInt(investAmount, 10) || isNaN(parseInt(investAmount, 10))}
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
      {!state.company && (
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
