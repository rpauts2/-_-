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
  playerOwnershipPercent?: number;
}

const sectors = Object.values(businessSectors).map(s => ({ 
  id: s.id, 
  name: s.name.split(' ')[0] === 'Розничная' ? '🛍️ Розница' : s.name.split(' ')[0] === 'Высокие' ? '💻 IT' : s.name.split(' ')[0] === 'Энергетика' ? '⚡ Энергетика' : s.name.split(' ')[0] === 'Коммунальные' ? '🚰 ЖКХ' : '🏭 ' + s.name,
  initialInvestment: s.initialInvestment 
}));

export default function BusinessPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [investAmount, setInvestAmount] = useState('10000');
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [expandedCategory, setExpandedCategory] = useState<string | null>('управление');
  const [priceValue, setPriceValue] = useState(state.company?.price || 100);
  const [hireCount, setHireCount] = useState('1');
  const [loanAmount, setLoanAmount] = useState('10000');
  const [analyticsSpend, setAnalyticsSpend] = useState('5000');
  const [marketingSpend, setMarketingSpend] = useState('10000');
  const [branchCount, setBranchCount] = useState('1');
  const [rdSpend, setRdSpend] = useState('50000');
  const [insuranceMonthly, setInsuranceMonthly] = useState('20000');
  const [franchiseCount, setFranchiseCount] = useState('1');
  const [charityAmount, setCharityAmount] = useState('50000');

  const createCompany = (sectorId: string) => {
    const sector = sectors.find(s => s.id === sectorId);
    if (!sector) return;
    
    const cost = sector.initialInvestment;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}, а у тебя $${Math.round(state.money)}`);
      return;
    }

    const competitors: Competitor[] = [
      { 
        id: 'comp1', 
        name: '🏪 ' + sector.name.split(' ')[0] + ' PRO', 
        capital: cost * 0.8, 
        price: 100, 
        marketShare: 30,
        type: 'aggressive'
      },
      { 
        id: 'comp2', 
        name: '⭐ Супер ' + sector.name.split(' ')[0], 
        capital: cost * 0.6, 
        price: 95, 
        marketShare: 20,
        type: 'moderate'
      },
      { 
        id: 'comp3', 
        name: '💼 Бизнес ' + sector.name.split(' ')[0], 
        capital: cost * 0.7, 
        price: 110, 
        marketShare: 25,
        type: 'defensive'
      },
    ] as any;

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
    setActiveSection('overview');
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
    const proceeds = state.company.capital * 0.7;
    setGameState({
      company: null,
      money: state.money + proceeds,
    });
    setActiveSection('overview');
    addLog(`📉 Закрыл компанию. Получил $${Math.round(proceeds)}`);
  };

  const changePrice = (newPrice: number) => {
    setPriceValue(newPrice);
    if (!state.company) return;
    
    const newCompany = { ...state.company, price: newPrice } as any;
    setGameState({ company: newCompany });
    
    const priceEffect = newPrice < 80 ? 'выросла' : newPrice > 120 ? 'упала' : 'осталась';
    addLog(`💵 Установил цену товара: $${newPrice} (доля рынка ${priceEffect})`);
  };

  const buyCompetitorStocks = (compId: string, percent: number) => {
    if (!state.company || !state.company.competitors) return;
    
    const competitor = state.company.competitors.find((c: any) => c.id === compId);
    if (!competitor) return;

    const costPerPercent = competitor.capital * 0.1;
    const totalCost = costPerPercent * percent;

    if (state.money < totalCost) {
      addLog(`❌ Недостаточно денег! Нужно $${Math.round(totalCost)}, а у тебя $${Math.round(state.money)}`);
      return;
    }

    const updatedCompetitors = state.company.competitors.map((c: any) => {
      if (c.id === compId) {
        const currentOwnership = c.playerOwnershipPercent || 0;
        return { ...c, playerOwnershipPercent: currentOwnership + percent };
      }
      return c;
    });

    setGameState({
      company: { ...state.company, competitors: updatedCompetitors },
      money: state.money - totalCost
    });

    addLog(`📈 Купил ${percent}% акций ${competitor.name} за $${Math.round(totalCost)}! Твоя доля: ${(competitor.playerOwnershipPercent || 0) + percent}%`);
  };

  const acquireCompetitor = (compId: string) => {
    if (!state.company || !state.company.competitors) return;
    
    const competitor = state.company.competitors.find((c: any) => c.id === compId);
    if (!competitor || (competitor.playerOwnershipPercent || 0) < 51) return;

    const remainingCompetitors = state.company.competitors.filter((c: any) => c.id !== compId);
    setGameState({
      company: { ...state.company, competitors: remainingCompetitors },
      money: state.money + competitor.capital
    });

    addLog(`🏆 ПОГЛОТИЛ компанию ${competitor.name}! Получил $${Math.round(competitor.capital)} активов!`);
  };

  const sellCompetitorStocks = (compId: string, percent: number) => {
    if (!state.company || !state.company.competitors) return;
    
    const competitor = state.company.competitors.find((c: any) => c.id === compId);
    if (!competitor || (competitor.playerOwnershipPercent || 0) < percent) return;

    const costPerPercent = competitor.capital * 0.1;
    const totalProceeds = costPerPercent * percent;

    const updatedCompetitors = state.company.competitors.map((c: any) => {
      if (c.id === compId) {
        const currentOwnership = c.playerOwnershipPercent || 0;
        return { ...c, playerOwnershipPercent: Math.max(0, currentOwnership - percent) };
      }
      return c;
    });

    setGameState({
      company: { ...state.company, competitors: updatedCompetitors },
      money: state.money + totalProceeds
    });

    addLog(`📉 Продал ${percent}% акций ${competitor.name} за $${Math.round(totalProceeds)}! Осталось: ${(competitor.playerOwnershipPercent || 0) - percent}%`);
  };

  const hireEmployees = () => {
    if (!state.company) return;
    const count = parseInt(hireCount, 10);
    if (isNaN(count) || count <= 0) return;
    
    const cost = count * 500;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег!`);
      return;
    }

    const newCompany = {
      ...state.company,
      employees: (state.company.employees || 1) + count,
      employeeSalaryPerDay: ((state.company.employeeSalaryPerDay || 0) + count * 100)
    } as any;

    setGameState({
      company: newCompany,
      money: state.money - cost
    });
    addLog(`👥 Нанял ${count} сотрудников! Теперь: ${newCompany.employees}`);
  };

  // КАТЕГОРИИ НАВИГАЦИИ
  const categories = [
    {
      id: 'управление',
      icon: '📊',
      name: 'Управление',
      items: [
        { id: 'overview', label: '📋 Обзор' },
        { id: 'prices', label: '💵 Цены' },
        { id: 'employees', label: '👥 Сотрудники' }
      ]
    },
    {
      id: 'финансы',
      icon: '💰',
      name: 'Финансы',
      items: [
        { id: 'loans', label: '🏦 Кредиты' },
        { id: 'ipo', label: '💎 IPO' },
        { id: 'insurance', label: '🛡️ Страховка' }
      ]
    },
    {
      id: 'развитие',
      icon: '📈',
      name: 'Развитие',
      items: [
        { id: 'marketing', label: '📢 Маркетинг' },
        { id: 'research', label: '🔬 R&D' },
        { id: 'branches', label: '🏢 Филиалы' }
      ]
    },
    {
      id: 'акции',
      icon: '⚔️',
      name: 'Конкуренты',
      items: [
        { id: 'competitors', label: '🎯 Акции & Захват' },
        { id: 'analytics', label: '📊 Аналитика' }
      ]
    },
    {
      id: 'бонусы',
      icon: '🎁',
      name: 'Бонусы',
      items: [
        { id: 'franchise', label: '🤝 Франшизы' },
        { id: 'reputation', label: '⭐ Репутация' }
      ]
    }
  ];

  return (
    <div className="space-y-2">
      {/* НАВИГАЦИЯ КАТЕГОРИЙ */}
      {state.company && (
        <div className="bg-gray-900 p-2 rounded border border-gray-700 space-y-1">
          {categories.map(cat => (
            <div key={cat.id}>
              <button
                onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
                className="w-full flex justify-between items-center p-2 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 text-white text-sm font-semibold transition"
              >
                <span>{cat.icon} {cat.name}</span>
                <span>{expandedCategory === cat.id ? '▼' : '▶'}</span>
              </button>
              
              {expandedCategory === cat.id && (
                <div className="grid grid-cols-2 gap-1 mt-1 pl-2">
                  {cat.items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`p-1.5 rounded text-xs font-semibold transition ${
                        activeSection === item.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* КОНТЕНТ ВКЛАДОК */}
      <div className="bg-gray-900 rounded border border-gray-700 overflow-hidden">
        {/* OVERVIEW */}
        {state.company && activeSection === 'overview' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-blue-900/30 p-2 rounded border border-blue-700">
              <div className="font-semibold text-blue-300 mb-2">📋 Обзор компании</div>
              <div className="grid grid-cols-2 gap-2 text-gray-300">
                <div>💰 Капитал: <span className="text-green-300">${Math.round(state.company.capital)}</span></div>
                <div>💵 Цена: <span className="text-yellow-300">${state.company.price || 100}</span></div>
                <div>📊 Доля: <span className="text-cyan-300">{state.company.marketShare || 25}%</span></div>
                <div>📈 Доход: <span className="text-lime-300">${Math.round((state.company.capital * 0.05) * ((state.company.marketShare || 25) / 25))}/д</span></div>
                <div>👥 Сотрудники: <span className="text-purple-300">{state.company.employees || 1}</span></div>
                <div>⭐ Репутация: <span className="text-purple-300">{state.company.reputation || 0}</span></div>
              </div>
            </div>

            <button onClick={() => setExpandedCategory(null)} className="w-full bg-red-600 hover:bg-red-700 text-white p-1 rounded text-xs font-semibold">
              🚪 Закрыть компанию
            </button>

            {state.company.competitors && state.company.competitors.length > 0 && (
              <div className="bg-red-900/50 p-2 rounded border border-red-700 space-y-1">
                <div className="text-red-300 font-semibold">⚔️ КОНКУРЕНТЫ ({state.company.competitors.length}):</div>
                {state.company.competitors.map((comp: any) => {
                  const typeEmoji = comp.type === 'aggressive' ? '🔴' : comp.type === 'defensive' ? '🟢' : '🟡';
                  return (
                    <div key={comp.id} className="bg-gray-800 p-1 rounded text-gray-300 space-y-0.5">
                      <div className="flex justify-between">
                        <span className="font-semibold text-sm">{comp.name}</span>
                        <span className="text-green-300">💰 ${Math.round(comp.capital)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span>{typeEmoji} {comp.marketShare}% доля</span>
                        <span>💵 ${comp.price}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PRICES */}
        {state.company && activeSection === 'prices' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-yellow-900/30 p-2 rounded border border-yellow-700">
              <div className="font-semibold text-yellow-300 mb-2">💵 Изменение цены товара</div>
              <div className="text-gray-300 mb-2">Текущая цена: ${priceValue}</div>
              <input
                type="range"
                min="50"
                max="200"
                value={priceValue}
                onChange={(e) => changePrice(parseInt(e.target.value, 10))}
                className="w-full mb-2"
              />
              <div className="grid grid-cols-3 gap-1 text-xs">
                <button onClick={() => changePrice(80)} className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded">💰 Дешево (-)</button>
                <button onClick={() => changePrice(100)} className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded">📊 Базовая</button>
                <button onClick={() => changePrice(120)} className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded">⬆️ Дорого</button>
              </div>
            </div>
          </div>
        )}

        {/* EMPLOYEES */}
        {state.company && activeSection === 'employees' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-purple-900/30 p-2 rounded border border-purple-700">
              <div className="font-semibold text-purple-300 mb-2">👥 Управление сотрудниками</div>
              <div className="bg-gray-800 p-2 rounded mb-2 space-y-1">
                <div>Сотрудники: <span className="text-yellow-300 font-semibold">{state.company.employees || 1}</span></div>
                <div>Зарплата/день: <span className="text-green-300 font-semibold">${state.company.employeeSalaryPerDay || 0}</span></div>
                <div>Бонус прибыли: <span className="text-blue-300 font-semibold">+{((state.company.employees || 1) - 1) * 10}%</span></div>
              </div>
              <input
                type="number"
                value={hireCount}
                onChange={(e) => setHireCount(e.target.value)}
                min="1"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Кол-во"
              />
              <button
                onClick={hireEmployees}
                disabled={state.money < (parseInt(hireCount, 10) || 0) * 500}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white p-1 rounded text-xs font-semibold"
              >
                👥 Нанять ({parseInt(hireCount, 10) * 500}$)
              </button>
            </div>
          </div>
        )}

        {/* COMPETITORS */}
        {state.company && activeSection === 'competitors' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-red-900/30 p-2 rounded border border-red-700">
              <div className="font-semibold text-red-300 mb-2">🎯 Акции & Захват</div>
              {(!state.company.competitors || state.company.competitors.length === 0) && (
                <div className="text-yellow-300 mb-2">⚠️ Конкуренты еще не загружены</div>
              )}
              {(state.company.competitors || []).map((comp: any) => {
                const costFor10 = Math.round(comp.capital * 0.1);
                const costFor5 = Math.round(comp.capital * 0.05);
                return (
                  <div key={comp.id} className="mb-2 p-2 bg-gray-800 rounded space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-yellow-300">{comp.name}</span>
                      <span className="text-green-300">💰 ${Math.round(comp.capital)}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-xs text-gray-300">
                      <div>💵 ${comp.price}</div>
                      <div>📊 {comp.marketShare}%</div>
                      <div>📈 ${Math.round(comp.capital * 0.05)}/д</div>
                    </div>
                    
                    {(comp.playerOwnershipPercent || 0) > 0 && (
                      <div className={`${(comp.playerOwnershipPercent || 0) >= 51 ? 'bg-yellow-900/50 border-yellow-700 text-yellow-300' : 'bg-green-900/50 border-green-700 text-green-300'} p-1 rounded border space-y-1`}>
                        <div>✅ Твои акции: {comp.playerOwnershipPercent}% | Дивиденды: ${Math.round((comp.capital * 0.05) * (comp.playerOwnershipPercent / 100))}/д {(comp.playerOwnershipPercent || 0) >= 51 && '🏆'}</div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => sellCompetitorStocks(comp.id, 5)}
                            disabled={(comp.playerOwnershipPercent || 0) < 5}
                            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white py-0.5 rounded text-xs font-semibold"
                          >
                            📉 -5%
                          </button>
                          <button
                            onClick={() => sellCompetitorStocks(comp.id, 10)}
                            disabled={(comp.playerOwnershipPercent || 0) < 10}
                            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white py-0.5 rounded text-xs font-semibold"
                          >
                            📉 -10%
                          </button>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-1">
                      {(comp.playerOwnershipPercent || 0) >= 51 ? (
                        <button
                          onClick={() => acquireCompetitor(comp.id)}
                          className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-0.5 rounded text-xs font-semibold"
                        >
                          🏆 ЗАХВАТИТЬ
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => buyCompetitorStocks(comp.id, 10)}
                            disabled={state.money < costFor10}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white py-0.5 rounded text-xs font-semibold"
                          >
                            +10% (${costFor10})
                          </button>
                          <button
                            onClick={() => buyCompetitorStocks(comp.id, 5)}
                            disabled={state.money < costFor5}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white py-0.5 rounded text-xs font-semibold"
                          >
                            +5% (${costFor5})
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LOANS */}
        {state.company && activeSection === 'loans' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-red-900/30 p-2 rounded border border-red-700">
              <div className="font-semibold text-red-300 mb-2">🏦 Кредиты</div>
              <div className="text-gray-300 mb-2">Процент: 10%/месяц | Макс: ${Math.round(state.company.capital * 2)}</div>
              <input
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Сумма"
              />
              <button className="w-full bg-red-600 hover:bg-red-700 text-white p-1 rounded text-xs font-semibold">
                💳 Взять кредит (${Math.round(parseInt(loanAmount || '0', 10) * 0.1)}/месяц)
              </button>
            </div>
          </div>
        )}

        {/* IPO */}
        {state.company && activeSection === 'ipo' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-purple-900/30 p-2 rounded border border-purple-700">
              <div className="font-semibold text-purple-300 mb-2">💎 IPO (выход на биржу)</div>
              <div className="text-gray-300 mb-2">Капитал: ${Math.round(state.company.capital)} | Нужно: $1,000,000</div>
              <button disabled className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white p-1 rounded text-xs font-semibold">
                🚀 IPO (получишь 50% денег)
              </button>
            </div>
          </div>
        )}

        {/* INSURANCE */}
        {state.company && activeSection === 'insurance' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-orange-900/30 p-2 rounded border border-orange-700">
              <div className="font-semibold text-orange-300 mb-2">🛡️ Страховка</div>
              <div className="text-gray-300 mb-2">Защита от рыночных событий (-20% урон)</div>
              <input
                type="number"
                value={insuranceMonthly}
                onChange={(e) => setInsuranceMonthly(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Сумма"
              />
              <button className="w-full bg-orange-600 hover:bg-orange-700 text-white p-1 rounded text-xs font-semibold">
                🛡️ Купить страховку (${insuranceMonthly}/месяц)
              </button>
            </div>
          </div>
        )}

        {/* MARKETING */}
        {state.company && activeSection === 'marketing' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-green-900/30 p-2 rounded border border-green-700">
              <div className="font-semibold text-green-300 mb-2">📢 Маркетинг</div>
              <div className="text-gray-300 mb-2">Эффект: 7 дней | +8% доход, +5-10% доля</div>
              <input
                type="number"
                value={marketingSpend}
                onChange={(e) => setMarketingSpend(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Сумма"
              />
              <button className="w-full bg-green-600 hover:bg-green-700 text-white p-1 rounded text-xs font-semibold">
                📢 Запустить кампанию (${marketingSpend})
              </button>
            </div>
          </div>
        )}

        {/* R&D */}
        {state.company && activeSection === 'research' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-cyan-900/30 p-2 rounded border border-cyan-700">
              <div className="font-semibold text-cyan-300 mb-2">🔬 R&D</div>
              <div className="text-gray-300 mb-2">Каждый уровень: +3% доход</div>
              <input
                type="number"
                value={rdSpend}
                onChange={(e) => setRdSpend(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Сумма"
              />
              <button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white p-1 rounded text-xs font-semibold">
                🔬 Инвестировать в R&D (${rdSpend})
              </button>
            </div>
          </div>
        )}

        {/* BRANCHES */}
        {state.company && activeSection === 'branches' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-blue-900/30 p-2 rounded border border-blue-700">
              <div className="font-semibold text-blue-300 mb-2">🏢 Филиалы</div>
              <div className="text-gray-300 mb-2">Стоимость: $50,000 | Эффект: +5% доход</div>
              <input
                type="number"
                value={branchCount}
                onChange={(e) => setBranchCount(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Кол-во"
              />
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white p-1 rounded text-xs font-semibold">
                🏢 Открыть филиалы (${parseInt(branchCount || '1', 10) * 50000})
              </button>
            </div>
          </div>
        )}

        {/* FRANCHISE */}
        {state.company && activeSection === 'franchise' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-amber-900/30 p-2 rounded border border-amber-700">
              <div className="font-semibold text-amber-300 mb-2">🤝 Франшизы</div>
              <div className="text-gray-300 mb-2">Стоимость: $100,000 | Пассивный: +2% от капитала/день</div>
              <input
                type="number"
                value={franchiseCount}
                onChange={(e) => setFranchiseCount(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Кол-во"
              />
              <button className="w-full bg-amber-600 hover:bg-amber-700 text-white p-1 rounded text-xs font-semibold">
                🤝 Открыть франшизу (${parseInt(franchiseCount || '1', 10) * 100000})
              </button>
            </div>
          </div>
        )}

        {/* REPUTATION */}
        {state.company && activeSection === 'reputation' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-fuchsia-900/30 p-2 rounded border border-fuchsia-700">
              <div className="font-semibold text-fuchsia-300 mb-2">⭐ Репутация</div>
              <div className="text-gray-300 mb-2">Репутация: {state.company.reputation || 0} | 50+: защита от захватов</div>
              <input
                type="number"
                value={charityAmount}
                onChange={(e) => setCharityAmount(e.target.value)}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs mb-1"
                placeholder="Сумма"
              />
              <button className="w-full bg-fuchsia-600 hover:bg-fuchsia-700 text-white p-1 rounded text-xs font-semibold">
                🎁 Благотворительность (${charityAmount})
              </button>
            </div>
          </div>
        )}

        {/* ANALYTICS */}
        {state.company && activeSection === 'analytics' && (
          <div className="p-3 space-y-2 text-xs">
            <div className="bg-slate-900/30 p-2 rounded border border-slate-700">
              <div className="font-semibold text-slate-300 mb-2">📊 Аналитика</div>
              <div className="text-gray-300">Информация о конкурентах и рынке на вкладке Конкуренты</div>
            </div>
          </div>
        )}
      </div>

      {/* СОЗДАНИЕ КОМПАНИИ */}
      {!state.company && (
        <div className="p-3 bg-gray-900 rounded border border-gray-700 space-y-2">
          <div className="text-sm font-semibold text-white mb-2">🏢 Создать компанию:</div>
          <div className="space-y-1">
            {sectors.map(sector => (
              <button
                key={sector.id}
                onClick={() => createCompany(sector.id)}
                disabled={state.money < sector.initialInvestment}
                className={`w-full p-2 rounded border text-left text-xs transition ${
                  state.money >= sector.initialInvestment
                    ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer text-white'
                    : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed text-gray-500'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{sector.name}</span>
                  <span className="text-yellow-300">📊 ${sector.initialInvestment / 1000}k</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ИНФО */}
      <div className="bg-gray-800 p-2 rounded border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold text-white mb-1">ℹ️ БИЗНЕС</div>
        <div>🏢 Создавай компании и зарабатывай каждый день!</div>
      </div>
    </div>
  );
}
