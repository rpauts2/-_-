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
  const [activeTab, setActiveTab] = useState<'overview' | 'competitors' | 'prices' | 'employees' | 'loans' | 'analytics' | 'marketing' | 'branches' | 'research' | 'ipo' | 'insurance' | 'franchise' | 'reputation'>('overview');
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
        type: 'aggressive' // Агрессивный конкурент - растет быстро
      },
      { 
        id: 'comp2', 
        name: '⭐ Супер ' + sector.name.split(' ')[0], 
        capital: cost * 0.6, 
        price: 95, 
        marketShare: 20,
        type: 'moderate' // Умеренный - обычный рост
      },
      { 
        id: 'comp3', 
        name: '💼 Бизнес ' + sector.name.split(' ')[0], 
        capital: cost * 0.7, 
        price: 110, 
        marketShare: 25,
        type: 'defensive' // Защитный - держит цены высоко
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
    setActiveTab('overview'); // ← СБРОС ВКЛАДКИ!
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

  const buyCompetitorStocks = (compId: string, percent: number) => {
    if (!state.company || !state.company.competitors) return;
    
    const competitor = state.company.competitors.find((c: any) => c.id === compId);
    if (!competitor) return;

    // Стоимость акций = 10% капитала конкурента за 10% акций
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
    
    const costPerEmployee = 500;
    const totalCost = costPerEmployee * count;
    
    if (state.money < totalCost) {
      addLog(`❌ Недостаточно денег! Нужно $${totalCost}`);
      return;
    }

    const currentEmployees = state.company.employees || 1;
    const newCompany = {
      ...state.company,
      employees: currentEmployees + count,
      employeeSalaryPerDay: (state.company.employeeSalaryPerDay || 0) + (100 * count)
    };

    setGameState({
      company: newCompany,
      money: state.money - totalCost
    });

    addLog(`👥 Нанял ${count} сотрудников за $${totalCost}! Зарплата: $${100 * count}/день`);
  };

  const takeBankLoan = () => {
    if (!state.company) return;
    const amount = parseInt(loanAmount, 10);
    if (isNaN(amount) || amount <= 0) return;
    
    const maxLoan = state.company.capital * 2; // макс кредит = 2x капитал
    if (amount > maxLoan) {
      addLog(`❌ Максимум кредита: $${Math.round(maxLoan)}`);
      return;
    }

    const newCompany = {
      ...state.company,
      bankLoan: (state.company.bankLoan || 0) + amount,
      bankLoanDebt: (state.company.bankLoanDebt || 0) + amount
    };

    setGameState({
      company: newCompany,
      money: state.money + amount
    });

    addLog(`🏦 Взял кредит: $${amount}! Процент: 10% в месяц (0.33% в день)`);
  };

  const repayBankLoan = () => {
    if (!state.company || !state.company.bankLoanDebt || state.company.bankLoanDebt <= 0) return;
    
    const debt = state.company.bankLoanDebt;
    if (state.money < debt) {
      addLog(`❌ Недостаточно денег для погашения! Нужно $${Math.round(debt)}`);
      return;
    }

    const newCompany = {
      ...state.company,
      bankLoan: 0,
      bankLoanDebt: 0
    };

    setGameState({
      company: newCompany,
      money: state.money - debt
    });

    addLog(`✅ Погасил кредит: $${Math.round(debt)}! Свободен от долга!`);
  };

  const buyAnalytics = () => {
    if (!state.company) return;
    const cost = parseInt(analyticsSpend, 10);
    if (isNaN(cost) || cost <= 0 || cost < 5000) return;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}`);
      return;
    }

    const newCompany = {
      ...state.company,
      analyticsLevel: (state.company.analyticsLevel || 0) + 1
    };

    setGameState({
      company: newCompany,
      money: state.money - cost
    });

    addLog(`📊 Купил аналитику (уровень ${(state.company.analyticsLevel || 0) + 1})! Теперь видна информация о конкурентах.`);
  };

  const startMarketing = () => {
    if (!state.company) return;
    const cost = parseInt(marketingSpend, 10);
    if (isNaN(cost) || cost <= 0 || cost < 5000) return;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}`);
      return;
    }

    const newCompany = {
      ...state.company,
      marketingBudget: (state.company.marketingBudget || 0) + cost,
      marketingDaysLeft: (state.company.marketingDaysLeft || 0) + 7
    };

    setGameState({
      company: newCompany,
      money: state.money - cost
    });

    addLog(`📢 Запустил рекламную кампанию на 7 дней! +5-10% к доле рынка в день.`);
  };

  const openBranch = () => {
    if (!state.company) return;
    const count = parseInt(branchCount, 10);
    if (isNaN(count) || count <= 0) return;
    
    const costPerBranch = 50000;
    const totalCost = costPerBranch * count;
    
    if (state.money < totalCost) {
      addLog(`❌ Недостаточно денег! Нужно $${totalCost}`);
      return;
    }

    const newCompany = {
      ...state.company,
      branches: (state.company.branches || 1) + count
    };

    setGameState({
      company: newCompany,
      money: state.money - totalCost
    });

    addLog(`🏢 Открыл ${count} новых филиалов! +${count * 5}% к доходу в день.`);
  };

  const investInRD = () => {
    if (!state.company) return;
    const cost = parseInt(rdSpend, 10);
    if (isNaN(cost) || cost <= 0 || cost < 10000) return;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}`);
      return;
    }

    const newCompany = {
      ...state.company,
      rdLevel: (state.company.rdLevel || 0) + 1
    };

    setGameState({
      company: newCompany,
      money: state.money - cost
    });

    addLog(`🔬 Инвестировал в R&D (уровень ${(state.company.rdLevel || 0) + 1})! +3% бонус к прибыли.`);
  };

  const doIPO = () => {
    if (!state.company || state.company.isIPO) return;
    if ((state.company.capital || 0) < 1000000) {
      addLog(`❌ Нужен капитал минимум $1,000,000!`);
      return;
    }

    const ipoProceed = Math.round((state.company.capital || 0) * 0.5);
    const newCompany = {
      ...state.company,
      isIPO: true,
      ipoShares: 20,
      ipoMarketPrice: 100
    };

    setGameState({
      company: newCompany,
      money: state.money + ipoProceed
    });

    addLog(`💰 IPO УСПЕШНО! Компания стала публичной! Получил $${ipoProceed}! Потерял 20% контроля.`);
  };

  const buyInsurance = () => {
    if (!state.company) return;
    const cost = parseInt(insuranceMonthly, 10);
    if (isNaN(cost) || cost <= 0 || cost < 10000) return;
    if (state.money < cost) {
      addLog(`❌ Недостаточно денег! Нужно $${cost}`);
      return;
    }

    const newCompany = {
      ...state.company,
      insuranceActive: true
    };

    setGameState({
      company: newCompany,
      money: state.money - cost
    });

    addLog(`🛡️ Страховка активирована на месяц! -20% урон от рыночных событий.`);
  };

  const openFranchise = () => {
    if (!state.company) return;
    const count = parseInt(franchiseCount, 10);
    if (isNaN(count) || count <= 0) return;
    
    const costPerFranchise = 100000;
    const totalCost = costPerFranchise * count;
    
    if (state.money < totalCost) {
      addLog(`❌ Недостаточно денег! Нужно $${totalCost}`);
      return;
    }

    const newCompany = {
      ...state.company,
      franchises: (state.company.franchises || 0) + count,
      franchiseIncome: (state.company.franchiseIncome || 0) + (count * (state.company.capital || 0) * 0.02)
    };

    setGameState({
      company: newCompany,
      money: state.money - totalCost
    });

    addLog(`🤝 Открыл ${count} франшиз! Пассивный доход: +$${Math.round(count * (state.company.capital || 0) * 0.02)}/день`);
  };

  const donateToCharity = () => {
    if (!state.company) return;
    const amount = parseInt(charityAmount, 10);
    if (isNaN(amount) || amount <= 0 || amount < 10000) return;
    if (state.money < amount) {
      addLog(`❌ Недостаточно денег!`);
      return;
    }

    const repGain = Math.floor(amount / 10000);
    const newCompany = {
      ...state.company,
      reputation: (state.company.reputation || 0) + repGain
    };

    setGameState({
      company: newCompany,
      money: state.money - amount
    });

    addLog(`🎁 Пожертвовал $${amount}! Репутация +${repGain}. Теперь защищён от враждебных захватов!`);
  };

  const rejectHostileTakeover = () => {
    if (!state.company) return;
    const rep = state.company.reputation || 0;
    
    if (rep < 50) {
      addLog(`❌ Репутация слишком низкая! Конкурент захватил твою компанию!`);
      // Конкурент захватил компанию
      setGameState({
        company: undefined,
        money: state.money
      });
      addLog(`💥 БАНКРОТСТВО! Конкурент выкупил твою компанию за $${state.company.hostileOfferAmount || 0}`);
      return;
    }

    const newCompany = {
      ...state.company,
      hostileOfferActive: false,
      hostileOfferAmount: undefined,
      reputation: rep - 5
    };

    setGameState({
      company: newCompany
    });

    addLog(`🛡️ Отклонил враждебное предложение! Репутация -5 (держал фронт).`);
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
          <button
            onClick={() => setActiveTab('employees')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'employees' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            👥 Сотрудники
          </button>
          <button
            onClick={() => setActiveTab('loans')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'loans' ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            🏦 Финансы
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'analytics' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            📊 Аналитика
          </button>
          <button
            onClick={() => setActiveTab('marketing')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'marketing' ? 'bg-pink-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            📢 Маркетинг
          </button>
          <button
            onClick={() => setActiveTab('branches')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'branches' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            🏢 Филиалы
          </button>
          <button
            onClick={() => setActiveTab('research')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'research' ? 'bg-violet-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            🔬 R&D
          </button>
          <button
            onClick={() => setActiveTab('ipo')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'ipo' ? 'bg-yellow-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            💰 IPO
          </button>
          <button
            onClick={() => setActiveTab('insurance')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'insurance' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            🛡️ Страховка
          </button>
          <button
            onClick={() => setActiveTab('franchise')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'franchise' ? 'bg-amber-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            🤝 Франшиза
          </button>
          <button
            onClick={() => setActiveTab('reputation')}
            className={`px-3 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${activeTab === 'reputation' ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            🎁 Репутация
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
            <div>Репутация: <span className="font-bold text-purple-300">⭐ {state.company.reputation || 0}</span> {(state.company.reputation || 0) >= 50 ? '✅ ЗАЩИТА ОТ ЗАХВАТОВ' : '⚠️ УЯЗВИМО'}</div>
            {state.company.franchises ? <div>Франшизы: <span className="font-bold text-amber-300">🤝 {state.company.franchises}</span> (+${Math.round(state.company.franchiseIncome || 0)}/день)</div> : null}
          </div>
          
          {/* Quick Competitors View */}
          {state.company.competitors && state.company.competitors.length > 0 ? (
            <div className="bg-red-900/50 p-2 rounded border border-red-700 space-y-1 mt-2">
              <div className="text-red-300 font-semibold text-xs">⚔️ КОНКУРЕНТЫ НА РЫНКЕ ({state.company.competitors.length}):</div>
              {state.company.competitors.map((comp: any) => {
                const typeEmoji = comp.type === 'aggressive' ? '🔴' : comp.type === 'defensive' ? '🟢' : '🟡';
                const typeLabel = comp.type === 'aggressive' ? 'Агрессив' : comp.type === 'defensive' ? 'Защитный' : 'Умеренный';
                return (
                  <div key={comp.id} className="text-xs text-gray-300 space-y-0.5 bg-gray-900 p-1 rounded">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">{comp.name}</span>
                      <span className="text-green-300">💰 ${Math.round(comp.capital)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-yellow-300">📊 {comp.marketShare}% доля</span>
                      <span className="text-blue-300">💵 ${comp.price}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">{typeEmoji} {typeLabel}</span>
                      <span className="text-purple-300">📈 ${Math.round(comp.capital * 0.05)}/день</span>
                    </div>
                  </div>
                );
              })}
              <button
                onClick={() => setActiveTab('competitors')}
                className="w-full mt-1 bg-red-600 hover:bg-red-700 text-white py-1 rounded text-xs font-semibold transition"
              >
                ⚔️ Полная вкладка конкурентов →
              </button>
            </div>
          ) : (
            <div className="bg-gray-800 p-2 rounded border border-gray-700 text-xs text-gray-400">
              ℹ️ Конкурентов еще нет на рынке
            </div>
          )}
          
          {state.company.hostileOfferActive && (
            <div className="bg-red-900/80 p-2 rounded border-2 border-red-500 space-y-2">
              <div className="text-red-300 font-semibold text-xs">⚠️ ВРАЖДЕБНОЕ ПРЕДЛОЖЕНИЕ!</div>
              <div className="text-yellow-300 text-xs">Конкурент предлагает: ${state.company.hostileOfferAmount}</div>
              {(state.company.reputation || 0) >= 50 ? (
                <div className="text-green-300 text-xs">✅ Защита: у тебя есть репутация!</div>
              ) : (
                <div className="text-red-300 text-xs font-semibold">❌ СРОЧНО: повысь репутацию или потеряешь компанию!</div>
              )}
              <button
                onClick={() => setActiveTab('reputation')}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white py-1 rounded text-xs font-semibold transition"
              >
                🎁 Перейти в репутацию
              </button>
            </div>
          )}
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

      {/* Loans Tab */}
      {state.company && activeTab === 'loans' && (
        <div className="space-y-2">
          <div className="bg-orange-900/30 p-3 rounded border border-orange-700 text-xs">
            <div className="font-semibold mb-3">🏦 Банковские кредиты:</div>
            
            <div className="bg-gray-800 p-2 rounded mb-3 space-y-1">
              {(state.company.bankLoanDebt || 0) > 0 ? (
                <>
                  <div className="text-red-300">💳 Долг банку: ${Math.round(state.company.bankLoanDebt)}</div>
                  <div className="text-yellow-300">📈 Дневной процент (0.33%): ${Math.round((state.company.bankLoanDebt || 0) * 0.0033)}</div>
                  <div className="text-blue-300">📅 Месячный процент (10%): ${Math.round((state.company.bankLoanDebt || 0) * 0.1)}</div>
                </>
              ) : (
                <div className="text-green-300">✅ Нет долгов! Можешь взять кредит для расширения.</div>
              )}
            </div>

            {(state.company.bankLoanDebt || 0) === 0 ? (
              <div className="space-y-2">
                <div className="text-gray-300">
                  Кредит для расширения (макс: ${Math.round((state.company.capital || 0) * 2)})
                </div>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  min="1000"
                  max={Math.round((state.company.capital || 0) * 2)}
                  className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                  placeholder="Сумма кредита"
                />
                <button
                  onClick={takeBankLoan}
                  disabled={state.money < 100}
                  className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
                >
                  🏦 Взять кредит ${parseInt(loanAmount, 10)}
                </button>
              </div>
            ) : (
              <button
                onClick={repayBankLoan}
                disabled={state.money < (state.company.bankLoanDebt || 0)}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                ✅ Погасить долг (${Math.round(state.company.bankLoanDebt)})
              </button>
            )}

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">📋 Условия:</div>
              <div className="text-gray-300">
                • Процент: 10% в месяц (0.33% в день)
                • Макс кредит: 2× от капитала компании
                • Можешь взять только 1 кредит одновременно
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {state.company && activeTab === 'analytics' && (
        <div className="space-y-2">
          <div className="bg-blue-900/30 p-3 rounded border border-blue-700 text-xs">
            <div className="font-semibold mb-3">📊 Аналитика конкурентов:</div>
            <div className="bg-gray-800 p-2 rounded mb-3">
              {(state.company.analyticsLevel || 0) > 0 ? (
                <div className="space-y-1">
                  <div className="text-blue-300">🔍 Уровень аналитики: {state.company.analyticsLevel}</div>
                  <div className="text-green-300">✅ Видишь капитал конкурентов</div>
                  <div className="text-green-300">✅ Видишь цены конкурентов</div>
                  {(state.company.analyticsLevel || 0) >= 2 && <div className="text-green-300">✅ Видишь их стратегию</div>}
                </div>
              ) : (
                <div className="text-gray-400">Купи аналитику, чтобы видеть информацию о конкурентах</div>
              )}
            </div>
            
            {(state.company.analyticsLevel || 0) < 3 && (
              <div className="space-y-2">
                <input
                  type="number"
                  value={analyticsSpend}
                  onChange={(e) => setAnalyticsSpend(e.target.value)}
                  min="5000"
                  className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                  placeholder="Сумма"
                />
                <button
                  onClick={buyAnalytics}
                  disabled={state.money < parseInt(analyticsSpend, 10)}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
                >
                  📊 Купить аналитику (${parseInt(analyticsSpend, 10)})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Marketing Tab */}
      {state.company && activeTab === 'marketing' && (
        <div className="space-y-2">
          <div className="bg-pink-900/30 p-3 rounded border border-pink-700 text-xs">
            <div className="font-semibold mb-3">📢 Рекламная кампания:</div>
            <div className="bg-gray-800 p-2 rounded mb-3 space-y-1">
              {(state.company.marketingDaysLeft || 0) > 0 ? (
                <>
                  <div className="text-green-300">🎬 Реклама активна!</div>
                  <div className="text-yellow-300">📅 Осталось дней: {state.company.marketingDaysLeft}</div>
                  <div className="text-blue-300">📈 +5-10% к доле рынка каждый день</div>
                </>
              ) : (
                <div className="text-gray-400">Нет активной рекламы</div>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="text-gray-300">Запустить кампанию на 7 дней</div>
              <input
                type="number"
                value={marketingSpend}
                onChange={(e) => setMarketingSpend(e.target.value)}
                min="5000"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                placeholder="Бюджет"
              />
              <button
                onClick={startMarketing}
                disabled={state.money < parseInt(marketingSpend, 10)}
                className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                📢 Реклама (${parseInt(marketingSpend, 10)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Branches Tab */}
      {state.company && activeTab === 'branches' && (
        <div className="space-y-2">
          <div className="bg-emerald-900/30 p-3 rounded border border-emerald-700 text-xs">
            <div className="font-semibold mb-3">🏢 Филиалы:</div>
            <div className="bg-gray-800 p-2 rounded mb-3 space-y-1">
              <div className="text-yellow-300">🏢 Активные филиалы: {state.company.branches || 1}</div>
              <div className="text-green-300">📈 Бонус к доходу: +{((state.company.branches || 1) - 1) * 5}%</div>
              <div className="text-blue-300">💰 Стоимость: $50,000 за филиал</div>
            </div>
            
            <div className="space-y-2">
              <input
                type="number"
                value={branchCount}
                onChange={(e) => setBranchCount(e.target.value)}
                min="1"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                placeholder="Количество"
              />
              <button
                onClick={openBranch}
                disabled={state.money < (parseInt(branchCount, 10) || 0) * 50000}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                🏢 Открыть ({(parseInt(branchCount, 10) || 0) * 50000} $)
              </button>
            </div>

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Эффект филиалов:</div>
              <div className="text-gray-300">
                • Каждый филиал даёт +5% к дневному доходу
                • Автоматически работают и генерируют доход
                • Стартовое количество: 1 филиал (головной офис)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* R&D Tab */}
      {state.company && activeTab === 'research' && (
        <div className="space-y-2">
          <div className="bg-violet-900/30 p-3 rounded border border-violet-700 text-xs">
            <div className="font-semibold mb-3">🔬 Исследования и разработки:</div>
            <div className="bg-gray-800 p-2 rounded mb-3">
              <div className="text-blue-300">📊 Уровень R&D: {state.company.rdLevel || 0}</div>
              <div className="text-green-300">✅ Бонус к прибыли: +{(state.company.rdLevel || 0) * 3}%</div>
            </div>
            
            <div className="space-y-2">
              <input
                type="number"
                value={rdSpend}
                onChange={(e) => setRdSpend(e.target.value)}
                min="10000"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                placeholder="Инвестиция"
              />
              <button
                onClick={investInRD}
                disabled={state.money < parseInt(rdSpend, 10)}
                className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                🔬 Инвестировать (${parseInt(rdSpend, 10)})
              </button>
            </div>

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Эффект:</div>
              <div className="text-gray-300">
                • Каждый уровень R&D +3% к прибыли
                • Улучшает качество продукта
                • Помогает конкурировать
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IPO Tab */}
      {state.company && activeTab === 'ipo' && (
        <div className="space-y-2">
          <div className="bg-yellow-900/30 p-3 rounded border border-yellow-700 text-xs">
            <div className="font-semibold mb-3">💰 Выход на IPO:</div>
            <div className="bg-gray-800 p-2 rounded mb-3">
              {state.company.isIPO ? (
                <>
                  <div className="text-green-300">✅ Компания публична!</div>
                  <div className="text-blue-300">📊 Доля инвесторов: 20%</div>
                  <div className="text-yellow-300">💵 Цена акции: $100</div>
                </>
              ) : (
                <>
                  <div className="text-yellow-300">📈 Требования для IPO:</div>
                  <div className={`text-${(state.company.capital || 0) >= 1000000 ? 'green' : 'red'}-300`}>
                    {(state.company.capital || 0) >= 1000000 ? '✅' : '❌'} Капитал $1M+ (текущий: ${Math.round((state.company.capital || 0) / 1000000)}M)
                  </div>
                </>
              )}
            </div>
            
            {!state.company.isIPO && (state.company.capital || 0) >= 1000000 && (
              <button
                onClick={doIPO}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                💰 Сделать IPO! Получу ~${Math.round((state.company.capital || 0) * 0.5)}
              </button>
            )}

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Эффект IPO:</div>
              <div className="text-gray-300">
                • Получишь деньги (50% от капитала)
                • Потеряешь 20% контроля
                • Акции будут торговаться на бирже
                • Можно купить их обратно
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Insurance Tab */}
      {state.company && activeTab === 'insurance' && (
        <div className="space-y-2">
          <div className="bg-red-900/30 p-3 rounded border border-red-700 text-xs">
            <div className="font-semibold mb-3">🛡️ Страховка:</div>
            <div className="bg-gray-800 p-2 rounded mb-3">
              {state.company.insuranceActive ? (
                <div className="text-green-300">✅ Страховка активна! -20% урон от событий</div>
              ) : (
                <div className="text-yellow-300">❌ Страховка не активна</div>
              )}
            </div>
            
            {!state.company.insuranceActive && (
              <div className="space-y-2">
                <input
                  type="number"
                  value={insuranceMonthly}
                  onChange={(e) => setInsuranceMonthly(e.target.value)}
                  min="10000"
                  className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                  placeholder="Месячный взнос"
                />
                <button
                  onClick={buyInsurance}
                  disabled={state.money < parseInt(insuranceMonthly, 10)}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
                >
                  🛡️ Купить (${parseInt(insuranceMonthly, 10)}/месяц)
                </button>
              </div>
            )}

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Защита:</div>
              <div className="text-gray-300">
                • -20% урон от рыночных событий
                • Если рынок упадёт на -25%, ты теряешь -20%
                • Страховка держится месяц (30 дней)
                • Хорошо для стабильности
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reputation Tab */}
      {state.company && activeTab === 'reputation' && (
        <div className="space-y-2">
          <div className="bg-orange-900/30 p-3 rounded border border-orange-700 text-xs">
            <div className="font-semibold mb-3">🎁 Репутация и благотворительность:</div>
            <div className="bg-gray-800 p-2 rounded mb-3 space-y-1">
              <div className="text-yellow-300">⭐ Репутация: {state.company.reputation || 0}</div>
              <div className="text-green-300">🛡️ Защита от захватов: {(state.company.reputation || 0) >= 50 ? '✅ ВЫСОКАЯ' : '⚠️ НИЗКАЯ'}</div>
            </div>
            
            {state.company.hostileOfferActive && (
              <div className="bg-red-900/50 p-2 rounded mb-3 border border-red-700 space-y-2">
                <div className="text-red-300 font-semibold">⚠️ ВРАЖДЕБНОЕ ПРЕДЛОЖЕНИЕ!</div>
                <div className="text-yellow-300">Конкурент пытается купить твою компанию за $${state.company.hostileOfferAmount}</div>
                <div className="text-gray-300">Репутация ≥50 = защита, иначе банкротство!</div>
                <button
                  onClick={rejectHostileTakeover}
                  className={`w-full py-2 rounded text-xs font-semibold transition ${(state.company.reputation || 0) >= 50 ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}
                >
                  {(state.company.reputation || 0) >= 50 ? '🛡️ Отклонить!' : '💥 Потеряю компанию!'}
                </button>
              </div>
            )}
            
            <div className="space-y-2">
              <div className="text-gray-300">Пожертвуй на благотворительность</div>
              <input
                type="number"
                value={charityAmount}
                onChange={(e) => setCharityAmount(e.target.value)}
                min="10000"
                step="10000"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                placeholder="Сумма"
              />
              <button
                onClick={donateToCharity}
                disabled={state.money < parseInt(charityAmount, 10)}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                🎁 Пожертвовать (${parseInt(charityAmount, 10)})
              </button>
            </div>

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Эффект репутации:</div>
              <div className="text-gray-300">
                • Каждые $10k пожертвования = +1 репутация
                • Репутация ≥50 = защита от враждебных захватов
                • Без защиты = конкурент выкупит компанию!
                • Используй с умом!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Franchise Tab */}
      {state.company && activeTab === 'franchise' && (
        <div className="space-y-2">
          <div className="bg-amber-900/30 p-3 rounded border border-amber-700 text-xs">
            <div className="font-semibold mb-3">🤝 Система франшиз:</div>
            <div className="bg-gray-800 p-2 rounded mb-3 space-y-1">
              <div className="text-yellow-300">🏪 Активные франшизы: {state.company.franchises || 0}</div>
              <div className="text-green-300">💰 Пассивный доход/день: ${Math.round(state.company.franchiseIncome || 0)}</div>
              <div className="text-blue-300">💵 Стоимость: $100,000 за франшизу</div>
            </div>
            
            <div className="space-y-2">
              <div className="text-gray-300">Лицензируй свой бизнес</div>
              <input
                type="number"
                value={franchiseCount}
                onChange={(e) => setFranchiseCount(e.target.value)}
                min="1"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                placeholder="Количество"
              />
              <button
                onClick={openFranchise}
                disabled={state.money < (parseInt(franchiseCount, 10) || 0) * 100000}
                className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                🤝 Открыть ({(parseInt(franchiseCount, 10) || 0) * 100000} $)
              </button>
            </div>

            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Эффект франшиз:</div>
              <div className="text-gray-300">
                • Каждая франшиза даёт 2% от капитала в день
                • Пассивный доход (не требует действий)
                • Франшизы работают автоматически
                • Отличный способ масштабироваться!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employees Tab */}
      {state.company && activeTab === 'employees' && (
        <div className="space-y-2">
          <div className="bg-purple-900/30 p-3 rounded border border-purple-700 text-xs">
            <div className="font-semibold mb-3">👥 Управление сотрудниками:</div>
            <div className="bg-gray-800 p-2 rounded mb-3 space-y-1">
              <div className="text-yellow-300">🎯 Текущие сотрудники: {state.company.employees || 1}</div>
              <div className="text-green-300">💰 Зарплата/день: ${state.company.employeeSalaryPerDay || 0}</div>
              <div className="text-blue-300">📈 Бонус к прибыли: +{((state.company.employees || 1) - 1) * 10}%</div>
            </div>
            
            <div className="space-y-2">
              <div className="text-gray-300">
                Нанять сотрудников: $500 за каждого
              </div>
              <input
                type="number"
                value={hireCount}
                onChange={(e) => setHireCount(e.target.value)}
                min="1"
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs"
                placeholder="Количество"
              />
              <button
                onClick={hireEmployees}
                disabled={state.money < (parseInt(hireCount, 10) || 0) * 500}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white py-2 rounded text-xs font-semibold transition"
              >
                👥 Нанять ({parseInt(hireCount, 10) * 500} $)
              </button>
            </div>
            
            <div className="mt-3 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold mb-1">💡 Эффект сотрудников:</div>
              <div className="text-gray-300">
                • Каждый даёт +10% бонус к прибыли
                • Потребляют $100 в день зарплату
                • Больше сотрудников = выше доход!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Competitors Tab */}
      {state.company && activeTab === 'competitors' && (
        <div className="space-y-2">
          <div className="bg-red-900/30 p-3 rounded border border-red-700">
            <div className="font-semibold mb-3">⚔️ Конкуренты на рынке & Покупка акций ({state.company.competitors?.length || 0}):</div>
            {(!state.company.competitors || state.company.competitors.length === 0) && (
              <div className="text-yellow-300 text-xs mb-2">⚠️ Конкуренты еще не загружены. Попробуй перезагрузить или создать новую компанию.</div>
            )}
            {(state.company.competitors || []).map((comp: any) => {
              const costFor10 = Math.round(comp.capital * 0.1);
              const costFor5 = Math.round(comp.capital * 0.05);
              return (
                <div key={comp.id} className="mb-3 p-2 bg-gray-800 rounded text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="font-semibold text-yellow-300">{comp.name}</span>
                    <span className="text-white">💰 ${Math.round(comp.capital)}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-gray-300">
                    <div>💵 ${comp.price}</div>
                    <div>📊 {comp.marketShare}%</div>
                    <div>📈 ${Math.round(comp.capital * 0.05)}/день</div>
                  </div>
                  
                  {(comp.playerOwnershipPercent || 0) > 0 && (
                    <div className={`${(comp.playerOwnershipPercent || 0) >= 51 ? 'bg-yellow-900/50 border-yellow-700 text-yellow-300' : 'bg-green-900/50 border-green-700 text-green-300'} p-1.5 rounded border space-y-1`}>
                      <div>
                        ✅ Твои акции: {comp.playerOwnershipPercent}% | Дивиденды: ${Math.round((comp.capital * 0.05) * (comp.playerOwnershipPercent / 100))}/день
                        {(comp.playerOwnershipPercent || 0) >= 51 && ' 🏆 МОЖЕШЬ ЗАХВАТИТЬ!'}
                      </div>
                      {(comp.playerOwnershipPercent || 0) > 0 && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => sellCompetitorStocks(comp.id, 5)}
                            disabled={(comp.playerOwnershipPercent || 0) < 5}
                            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white py-0.5 rounded text-xs font-semibold transition"
                          >
                            📉 Продать -5%
                          </button>
                          <button
                            onClick={() => sellCompetitorStocks(comp.id, 10)}
                            disabled={(comp.playerOwnershipPercent || 0) < 10}
                            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white py-0.5 rounded text-xs font-semibold transition"
                          >
                            📉 Продать -10%
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex gap-1">
                    {(comp.playerOwnershipPercent || 0) >= 51 ? (
                      <button
                        onClick={() => acquireCompetitor(comp.id)}
                        className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-1 rounded text-xs font-semibold transition"
                      >
                        🏆 ЗАХВАТИТЬ (${Math.round(comp.capital)})
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => buyCompetitorStocks(comp.id, 10)}
                          disabled={state.money < costFor10}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white py-1 rounded text-xs font-semibold transition"
                        >
                          📈 +10% (${costFor10})
                        </button>
                        <button
                          onClick={() => buyCompetitorStocks(comp.id, 5)}
                          disabled={state.money < costFor5}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white py-1 rounded text-xs font-semibold transition"
                        >
                          +5% (${costFor5})
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            
            <div className="mt-4 p-2 bg-blue-900/30 rounded border border-blue-700 text-xs">
              <div className="font-semibold">🏢 Твоя компания:</div>
              <div className="grid grid-cols-2 gap-2 mt-1 text-gray-300">
                <div>💰 Капитал: ${Math.round(state.company.capital)}</div>
                <div>💵 Цена: ${state.company.price || 100}</div>
                <div>📊 Доля рынка: {state.company.marketShare || 25}%</div>
                <div>📈 Доход: ${Math.round((state.company.capital * 0.05) * ((state.company.marketShare || 25) / 25))}/день</div>
              </div>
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
