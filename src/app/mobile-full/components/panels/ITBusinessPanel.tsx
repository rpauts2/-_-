'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';

export default function ITBusinessPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  if (!state.hasITBusiness) {
    return (
      <div className="overflow-y-auto h-full p-4 space-y-3">
        <div className="bg-blue-900/30 p-4 rounded-lg border border-blue-700">
          <div className="text-sm font-semibold text-blue-300 mb-2">💻 ИТ бизнес</div>
          <div className="text-xs text-gray-300 space-y-2">
            <p>ИТ бизнес недоступен.</p>
            <p>💼 Требуется: пройти онлайн-курс программирования ($300, Интеллект 2+)</p>
          </div>
        </div>
      </div>
    );
  }

  const startProject = (type: 'app' | 'website') => {
    if (state.itProject.isActive) {
      addLog('❌ Вы уже работаете над проектом!');
      return;
    }

    setGameState({
      itProject: {
        isActive: true,
        isFrozen: false,
        type,
        daysInDevelopment: 0,
        investedAmount: 0,
        bugs: type === 'app' ? 50 : 30,
        inMiniGame: false,
        miniGameBugs: 0,
        miniGameScore: 0,
        isSoldOut: false,
        sellPrice: 0,
        bestBugsCount: type === 'app' ? 50 : 30,
        currentInvestmentOffer: null,
        investmentOfferDismissed: false,
      },
    });
    addLog(`✅ Начал разработку ${type === 'app' ? 'мобильного приложения' : 'веб-сайта'}!`);
  };

  const acceptInvestmentOffer = () => {
    if (!state.itProject.currentInvestmentOffer) return;

    const amount = state.itProject.currentInvestmentOffer.amount;

    if (state.money < amount) {
      addLog(`❌ Недостаточно денег для инвестирования $${amount}`);
      return;
    }

    const bugsFixedByInvestment = Math.round((amount / 100) * 8);
    const newBugs = Math.max(0, state.itProject.bugs - bugsFixedByInvestment);

    setGameState({
      money: state.money - amount,
      itProject: {
        ...state.itProject,
        investedAmount: state.itProject.investedAmount + amount,
        bugs: newBugs,
        currentInvestmentOffer: null,
        investmentOfferDismissed: false,
      },
    });
    addLog(`✅ Принял предложение! Инвестировал $${amount}! Специалисты исправили ${bugsFixedByInvestment} ошибок!`);
  };

  const rejectInvestmentOffer = () => {
    setGameState({
      itProject: {
        ...state.itProject,
        currentInvestmentOffer: null,
        investmentOfferDismissed: true,
      },
    });
    addLog(`❌ Отклонил предложение инвестирования`);
  };

  const developProject = () => {
    if (!state.itProject.isActive) {
      addLog('❌ Нет активного проекта!');
      return;
    }

    if (state.actionsLeft <= 0) {
      addLog('❌ Нет действий! Используйте "Следующий день"');
      return;
    }

    // СЛУЧАЙНОЕ СОБЫТИЕ: предложение инвестировать
    const investmentChance = Math.random();
    let newOffer = state.itProject.currentInvestmentOffer;

    if (investmentChance < 0.25 && !state.itProject.currentInvestmentOffer && !state.itProject.investmentOfferDismissed) {
      // 25% шанс получить предложение инвестировать
      const possibleAmounts = [100, 250, 350, 500, 700, 1000, 1500];
      const randomAmount = possibleAmounts[Math.floor(Math.random() * possibleAmounts.length)];
      newOffer = { amount: randomAmount, dayOffered: state.day };
      addLog(`💡 Поступило ПРЕДЛОЖЕНИЕ: инвестировать $${randomAmount} в разработку!`);
    }

    const baseFixedBugs = 3;
    const bonusFromInvestment = Math.round(state.itProject.investedAmount / 1000);
    const bugsFixed = baseFixedBugs + bonusFromInvestment;
    const newBugs = Math.max(0, state.itProject.bugs - bugsFixed);

    setGameState({
      actionsLeft: state.actionsLeft - 1,
      itProject: {
        ...state.itProject,
        daysInDevelopment: state.itProject.daysInDevelopment + 1,
        bugs: newBugs,
        currentInvestmentOffer: newOffer,
      },
    });
    addLog(`🔧 Работал над проектом! Исправил ${bugsFixed} ошибок. Осталось: ${newBugs}`);
  };

  const startMiniGame = () => {
    if (state.itProject.bugs === 0) {
      addLog('❌ Нет ошибок для исправления!');
      return;
    }

    setGameState({
      itProject: {
        ...state.itProject,
        inMiniGame: true,
        miniGameBugs: state.itProject.bugs,
        miniGameScore: 0,
      },
    });
    addLog('🎮 Запустил мини-игру отладки!');
  };

  const playMiniGame = () => {
    if (!state.itProject.inMiniGame) {
      startMiniGame();
      return;
    }

    const successChance = Math.random();
    const isSuccess = successChance > 0.3;

    if (isSuccess) {
      const newBugs = Math.max(0, state.itProject.miniGameBugs - 1);
      const newScore = state.itProject.miniGameScore + 1;

      setGameState({
        itProject: {
          ...state.itProject,
          miniGameBugs: newBugs,
          miniGameScore: newScore,
        },
      });
      addLog(`✅ Поймал ошибку! (+1 очко)`);

      if (newBugs === 0) {
        addLog('🎉 ВСЕ ОШИБКИ ИСПРАВЛЕНЫ! 🎮');
      }
    } else {
      addLog('❌ Попал! Ошибка не исправилась.');
    }
  };

  const finishMiniGame = () => {
    const newBugs = state.itProject.miniGameBugs;

    setGameState({
      itProject: {
        ...state.itProject,
        inMiniGame: false,
        bugs: newBugs,
      },
    });
    addLog(`🏁 Закончил мини-игру! Исправил ${state.itProject.miniGameScore} ошибок.`);
  };

  const calculateSalePrice = (): number => {
    // ПОЛНЫЙ РАНДОМ: база $500 - $100,000
    let basePrice = Math.random() * 99500 + 500;

    // БОЛЬШОЙ РАНДОМ ПРОВАЛА: 15% шанс что проект провалится полностью
    if (Math.random() < 0.15) {
      return 0; // Полный провал!
    }

    // РАНДОМ ПЛОХОГО ЗАПУСКА: 20% шанс низкой цены ($500-$2000)
    if (Math.random() < 0.2) {
      return Math.round(Math.random() * 1500 + 500);
    }

    // Влияние дней: +20% за хорошую разработку
    const daysMultiplier = 1 + (Math.min(state.itProject.daysInDevelopment, 30) / 30) * 0.2;

    // Влияние ошибок: -40% за много ошибок
    const bugsQuality = Math.max(0, state.itProject.bestBugsCount - state.itProject.bugs);
    const qualityMultiplier = 0.6 + (bugsQuality / state.itProject.bestBugsCount) * 0.4;

    // Влияние инвестиций: каждые $500 инвестиций = +$200
    const investmentBonus = Math.round((state.itProject.investedAmount / 500) * 200);

    // РАНДОМ УДАЧИ: ±30% рандомная везение
    const luck = 0.7 + Math.random() * 0.6;

    const finalPrice = Math.round((basePrice * daysMultiplier * qualityMultiplier * luck) + investmentBonus);
    return Math.max(0, finalPrice);
  };

  const launchProject = () => {
    if (!state.itProject.isActive) {
      addLog('❌ Нет активного проекта!');
      return;
    }

    if (state.itProject.bugs > 10) {
      addLog(`❌ Слишком много ошибок!`);
      return;
    }

    if (state.itProject.daysInDevelopment < 10) {
      addLog('❌ Нужно минимум 10 дней разработки!');
      return;
    }

    const hasAcquisition = Math.random() > 0.35; // 65% шанс выкупа
    let sellPrice = 0;
    let message = '';

    if (hasAcquisition) {
      sellPrice = calculateSalePrice();

      if (sellPrice === 0) {
        message = `💥 ПРОВАЛ! Проект был куплен инвесторами, но вышел на рынок в убыток! Вы потеряли вложения!`;
      } else {
        const companySize =
          sellPrice > 80000 ? '🏆 МЕГА' : sellPrice > 50000 ? '🏆 КРУПНАЯ' : sellPrice > 20000 ? '🏢 СРЕДНЯЯ' : '💼 НЕБОЛЬШАЯ';
        const profit = sellPrice - state.itProject.investedAmount;
        const profitText = profit > 0 ? `✅ +$${profit}` : `❌ -$${Math.abs(profit)}`;
        message = `🎉 ВЫКУП! ${companySize} компания выкупила вашу разработку за $${sellPrice}! ${profitText}`;
      }
    } else {
      sellPrice = Math.random() * 3000 + 500; // $500-$3500 без выкупа
      message = `🚀 Запустили ${state.itProject.type === 'app' ? 'приложение' : 'сайт'}! Заработали $${Math.round(sellPrice)}!`;
    }

    setGameState({
      money: state.money + sellPrice,
      itProject: {
        isActive: false,
        isFrozen: false,
        type: 'none',
        daysInDevelopment: 0,
        investedAmount: 0,
        bugs: 0,
        inMiniGame: false,
        miniGameBugs: 0,
        miniGameScore: 0,
        isSoldOut: true,
        sellPrice: sellPrice,
        bestBugsCount: 0,
        currentInvestmentOffer: null,
        investmentOfferDismissed: false,
      },
    });
    addLog(message);
  };

  const freezeProject = () => {
    setGameState({
      itProject: {
        ...state.itProject,
        isFrozen: !state.itProject.isFrozen,
      },
    });
    addLog(`${!state.itProject.isFrozen ? '❄️ Проект заморожен' : '🔥 Проект разморожен'}`);
  };

  const readiness = Math.round(
    (Math.min(state.itProject.daysInDevelopment, 20) / 20) * 50 +
    ((10 - Math.min(state.itProject.bugs, 10)) / 10) * 50
  );

  // МИНИ-ИГРА
  if (state.itProject.inMiniGame) {
    return (
      <div className="overflow-y-auto h-full p-4 space-y-3">
        <div className="bg-gradient-to-r from-purple-900 to-purple-800 p-6 rounded-lg border border-purple-600">
          <div className="text-2xl font-bold text-purple-300 mb-4 text-center">🎮 МИНИ-ИГРА</div>

          <div className="space-y-4">
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-300 mb-2">Ошибок: {state.itProject.miniGameBugs}</div>
              <div className="text-sm text-gray-300">Очки: {state.itProject.miniGameScore}</div>
            </div>

            <button
              onClick={playMiniGame}
              className="w-full p-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg text-lg font-bold transition"
            >
              🎯 ПОЙМАЙ!
            </button>

            <button
              onClick={finishMiniGame}
              className="w-full p-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-xs transition"
            >
              ⏹️ Выход
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ПРЕДЛОЖЕНИЕ ИНВЕСТИРОВАНИЯ
  if (state.itProject.currentInvestmentOffer && state.itProject.isActive) {
    return (
      <div className="overflow-y-auto h-full p-4 space-y-3">
        <div className="bg-gradient-to-r from-green-900 to-green-800 p-6 rounded-lg border border-green-600 animate-pulse">
          <div className="text-lg font-bold text-green-300 mb-4">💡 ПОСТУПИЛО ПРЕДЛОЖЕНИЕ!</div>

          <div className="bg-green-900/50 p-4 rounded-lg mb-4">
            <div className="text-center">
              <div className="text-5xl font-bold text-green-400 mb-2">${state.itProject.currentInvestmentOffer.amount}</div>
              <div className="text-sm text-gray-300">Предложили инвестировать в ваш проект!</div>
              <div className="text-xs text-gray-400 mt-2">Это исправит ~{Math.round((state.itProject.currentInvestmentOffer.amount / 100) * 8)} ошибок</div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={acceptInvestmentOffer}
              disabled={state.money < state.itProject.currentInvestmentOffer.amount}
              className="w-full p-3 bg-green-700 hover:bg-green-600 disabled:bg-gray-700 text-white rounded text-sm font-bold transition"
            >
              ✅ ПРИНЯТЬ
            </button>
            <button
              onClick={rejectInvestmentOffer}
              className="w-full p-3 bg-red-700 hover:bg-red-600 text-white rounded text-sm font-bold transition"
            >
              ❌ ОТКЛОНИТЬ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Project Status */}
      {state.itProject.isActive && (
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 rounded-lg border border-blue-700">
          <div className="text-sm font-semibold text-blue-300 mb-2">
            💻 {state.itProject.type === 'app' ? 'Приложение' : 'Сайт'}
          </div>
          <div className="space-y-2">
            <div className="space-y-1 text-xs text-gray-300">
              <div>Дней: <span className="font-bold text-yellow-300">{state.itProject.daysInDevelopment}</span></div>
              <div>Инвестировано: <span className="font-bold text-orange-300">${state.itProject.investedAmount}</span></div>
              <div>Ошибок: <span className="font-bold text-red-300">{state.itProject.bugs}</span></div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>Готовность:</span>
                <span className="font-bold text-green-400">{readiness}%</span>
              </div>
              <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-400 h-full transition-all"
                  style={{ width: `${readiness}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-3">
            <button
              onClick={developProject}
              disabled={state.actionsLeft <= 0}
              className="w-full p-2 bg-blue-700 hover:bg-blue-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              🔧 Работать ({state.actionsLeft})
            </button>

            <button
              onClick={startMiniGame}
              disabled={state.itProject.bugs === 0}
              className="w-full p-2 bg-purple-700 hover:bg-purple-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              🎮 Мини-игра ({state.itProject.bugs} ошибок)
            </button>

            <button
              onClick={launchProject}
              disabled={state.itProject.bugs > 10 || state.itProject.daysInDevelopment < 10}
              className="w-full p-2 bg-yellow-700 hover:bg-yellow-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              🚀 Запустить
            </button>

            <button
              onClick={freezeProject}
              className={`w-full p-2 rounded text-xs font-semibold transition ${
                state.itProject.isFrozen ? 'bg-orange-700 hover:bg-orange-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
            >
              {state.itProject.isFrozen ? '🔥 Разморозить' : '❄️ Заморозить'}
            </button>
          </div>
        </div>
      )}

      {/* New Project */}
      {!state.itProject.isActive && !state.itProject.isSoldOut && (
        <div className="bg-blue-900/30 p-4 rounded-lg border border-blue-700 space-y-3">
          <div className="text-sm font-semibold text-blue-300">💡 Новый проект</div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => startProject('app')}
              className="p-3 bg-blue-800 hover:bg-blue-700 border border-blue-600 rounded-lg transition text-xs font-semibold"
            >
              <div className="text-lg mb-1">📱</div>
              <div>Приложение</div>
              <div className="text-gray-400 text-xs mt-1">50 ошибок</div>
            </button>
            <button
              onClick={() => startProject('website')}
              className="p-3 bg-blue-800 hover:bg-blue-700 border border-blue-600 rounded-lg transition text-xs font-semibold"
            >
              <div className="text-lg mb-1">🌐</div>
              <div>Сайт</div>
              <div className="text-gray-400 text-xs mt-1">30 ошибок</div>
            </button>
          </div>
        </div>
      )}

      {/* Last Sale Info */}
      {state.itProject.isSoldOut && (
        <div className="bg-green-900/30 p-4 rounded-lg border border-green-700">
          <div className="text-sm font-semibold text-green-300">✅ Проект завершен!</div>
          <div className="text-xs text-gray-300 mt-2">
            <div>Выручка: <span className="text-green-400 font-bold">${state.itProject.sellPrice}</span></div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-700 text-xs text-blue-200">
        <div className="font-semibold mb-1">💡 Стратегия ИТ:</div>
        <div className="space-y-1 text-xs">
          <div>🎲 <strong>Случайные предложения</strong> инвестировать ($100-$1500)</div>
          <div>🎲 <strong>Рандом заработков</strong> - 15% шанс полного провала!</div>
          <div>🎲 <strong>Много везения</strong> в бизнесе - как в жизни!</div>
          <div>💰 Нет гарантий - даже идеальный проект может провалиться</div>
        </div>
      </div>
    </div>
  );
}
