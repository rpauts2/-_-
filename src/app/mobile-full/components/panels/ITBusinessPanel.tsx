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
        miniGameCombo: 0,
        miniGameComboTarget: 2,
        miniGameMisses: 0,
        miniGameMaxCombo: 0,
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

    const investmentChance = Math.random();
    let newOffer = state.itProject.currentInvestmentOffer;

    // ВСЕГДА пытаемся показать новое предложение если нет текущего
    if (investmentChance < 0.25 && !state.itProject.currentInvestmentOffer) {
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
        investmentOfferDismissed: false,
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
        miniGameCombo: 0,
        miniGameComboTarget: 2 + Math.floor(Math.random() * 2), // 2-3 ловли
        miniGameMisses: 0,
        miniGameMaxCombo: 0,
      },
    });
    addLog('🎮 МИНИ-ИГРА: Лови ошибки подряд без пропусков! 🎯');
  };

  const playMiniGame = () => {
    if (!state.itProject.inMiniGame) {
      startMiniGame();
      return;
    }

    const successChance = Math.random();
    const isSuccess = successChance > 0.25; // 75% шанс

    if (isSuccess) {
      const newCombo = state.itProject.miniGameCombo + 1;
      const newMaxCombo = Math.max(state.itProject.miniGameMaxCombo, newCombo);

      if (newCombo >= state.itProject.miniGameComboTarget) {
        // ЗАВЕРШИЛ КОМБО - ошибка исправлена!
        const newBugs = Math.max(0, state.itProject.miniGameBugs - 1);
        const newScore = state.itProject.miniGameScore + (10 + newCombo * 5); // Бонус за длинную комбо
        const newTarget = 2 + Math.floor(Math.random() * 2);

        setGameState({
          itProject: {
            ...state.itProject,
            miniGameBugs: newBugs,
            miniGameScore: newScore,
            miniGameCombo: 0,
            miniGameComboTarget: newTarget,
            miniGameMaxCombo: newMaxCombo,
          },
        });
        addLog(`🎉 КОМБО ЗАВЕРШЕНА! Ошибка исправлена! Очки: +${10 + newCombo * 5} | Осталось ошибок: ${newBugs}`);

        if (newBugs === 0) {
          addLog('🏆 ВСЕ ОШИБКИ ИСПРАВЛЕНЫ! ИДЕАЛЬНЫЙ ЗАПУСК!');
        }
      } else {
        // Продолжаем комбо
        setGameState({
          itProject: {
            ...state.itProject,
            miniGameCombo: newCombo,
            miniGameMaxCombo: newMaxCombo,
          },
        });
        addLog(`✅ ПОЙМАЛ! КОМБО: ${newCombo}/${state.itProject.miniGameComboTarget} (нужно ещё ${state.itProject.miniGameComboTarget - newCombo})`);
      }
    } else {
      // ОШИБКА - комбо обнулилась!
      const newMisses = state.itProject.miniGameMisses + 1;

      setGameState({
        itProject: {
          ...state.itProject,
          miniGameCombo: 0,
          miniGameMisses: newMisses,
        },
      });
      addLog(`❌ ПОПАЛ! КОМБО ОБНУЛИЛАСЬ! 💥 Пропусков: ${newMisses}`);
    }
  };

  const finishMiniGame = () => {
    const errorsFixed = state.itProject.miniGameScore > 0 ? 1 : 0;
    const newBugs = Math.max(0, state.itProject.bugs - errorsFixed);

    setGameState({
      itProject: {
        ...state.itProject,
        inMiniGame: false,
        bugs: newBugs,
        miniGameBugs: 0,
        miniGameCombo: 0,
        miniGameMisses: 0,
        investmentOfferDismissed: false,
      },
    });

    const stats = `🏁 ИТОГИ МИНИ-ИГРЫ:
• Очки: ${state.itProject.miniGameScore}
• Макс комбо: ${state.itProject.miniGameMaxCombo}
• Пропусков: ${state.itProject.miniGameMisses}
• Ошибок исправлено: ${errorsFixed}
• Осталось ошибок: ${newBugs}`;

    addLog(stats);
  };

  const calculateSalePrice = (): number => {
    let basePrice = Math.random() * 99500 + 500;

    if (Math.random() < 0.15) {
      return 0;
    }

    if (Math.random() < 0.2) {
      return Math.round(Math.random() * 1500 + 500);
    }

    const daysMultiplier = 1 + (Math.min(state.itProject.daysInDevelopment, 30) / 30) * 0.2;
    const bugsQuality = Math.max(0, state.itProject.bestBugsCount - state.itProject.bugs);
    const qualityMultiplier = 0.6 + (bugsQuality / state.itProject.bestBugsCount) * 0.4;
    const investmentBonus = Math.round((state.itProject.investedAmount / 500) * 200);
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

    const hasAcquisition = Math.random() > 0.35;
    let sellPrice = 0;
    let message = '';

    if (hasAcquisition) {
      sellPrice = calculateSalePrice();

      if (sellPrice === 0) {
        message = `💥 ПРОВАЛ! Проект был куплен инвесторами, но вышел на рынок в убыток!`;
      } else {
        const companySize =
          sellPrice > 80000 ? '🏆 МЕГА' : sellPrice > 50000 ? '🏆 КРУПНАЯ' : sellPrice > 20000 ? '🏢 СРЕДНЯЯ' : '💼 НЕБОЛЬШАЯ';
        const profit = sellPrice - state.itProject.investedAmount;
        const profitText = profit > 0 ? `✅ +$${profit}` : `❌ -$${Math.abs(profit)}`;
        message = `🎉 ВЫКУП! ${companySize} компания выкупила вашу разработку за $${sellPrice}! ${profitText}`;
      }
    } else {
      sellPrice = Math.random() * 3000 + 500;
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
        miniGameCombo: 0,
        miniGameComboTarget: 2,
        miniGameMisses: 0,
        miniGameMaxCombo: 0,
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
    const comboPercentage = (state.itProject.miniGameCombo / state.itProject.miniGameComboTarget) * 100;
    const comboColor =
      state.itProject.miniGameCombo === 0
        ? 'from-gray-600 to-gray-500'
        : state.itProject.miniGameCombo === 1
          ? 'from-yellow-600 to-yellow-500'
          : state.itProject.miniGameCombo === 2
            ? 'from-orange-600 to-orange-500'
            : 'from-red-600 to-red-500';

    return (
      <div className="overflow-y-auto h-full p-4 space-y-4">
        <div className="bg-gradient-to-r from-purple-900 to-purple-800 p-6 rounded-lg border-2 border-purple-600">
          <div className="text-3xl font-bold text-purple-300 mb-2 text-center">🎮 МИНИ-ИГРА</div>
          <div className="text-xs text-gray-400 text-center">ЛОВИ ОШИБКИ ПОДРЯД БЕЗ ПРОПУСКОВ!</div>
        </div>

        {/* КОМБО ПРОГРЕСС БАР */}
        <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
          <div className="text-center mb-3">
            <div className="text-4xl font-bold text-yellow-400">
              {state.itProject.miniGameCombo} / {state.itProject.miniGameComboTarget}
            </div>
            <div className="text-xs text-gray-400">
              {state.itProject.miniGameCombo === 0
                ? '🟢 Начните комбо!'
                : state.itProject.miniGameCombo === state.itProject.miniGameComboTarget
                  ? '🎉 ЗАВЕРШИТЕ!'
                  : `⚠️ Нужно ещё ${state.itProject.miniGameComboTarget - state.itProject.miniGameCombo}`}
            </div>
          </div>

          <div className="h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-700 mb-3">
            <div
              className={`bg-gradient-to-r ${comboColor} h-full transition-all duration-200`}
              style={{ width: `${Math.min(comboPercentage, 100)}%` }}
            />
          </div>

          {/* СТАТЫ */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-gray-800/50 p-2 rounded border border-gray-700">
              <div className="text-gray-400">Ошибок</div>
              <div className="font-bold text-red-400">{state.itProject.miniGameBugs}</div>
            </div>
            <div className="bg-gray-800/50 p-2 rounded border border-gray-700">
              <div className="text-gray-400">Очки</div>
              <div className="font-bold text-green-400">{state.itProject.miniGameScore}</div>
            </div>
            <div className="bg-gray-800/50 p-2 rounded border border-gray-700">
              <div className="text-gray-400">Пропусков</div>
              <div className="font-bold text-yellow-400">{state.itProject.miniGameMisses}</div>
            </div>
          </div>
        </div>

        {/* БОЛЬШАЯ КНОПКА ИГРЫ */}
        <button
          onClick={playMiniGame}
          className={`w-full p-6 rounded-lg text-white font-bold text-2xl transition-all transform hover:scale-105 active:scale-95 ${
            state.itProject.miniGameCombo > 0
              ? 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 border-2 border-red-500 animate-pulse'
              : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-2 border-blue-400'
          }`}
        >
          {state.itProject.miniGameCombo > 0 ? '⚡ ЛОВИ!' : '🎯 ПОЙМАЙ ОШИБКУ!'}
        </button>

        {/* ПОДСКАЗКА */}
        <div className="bg-purple-900/30 p-3 rounded-lg border border-purple-700 text-xs text-purple-200">
          <div className="font-semibold mb-1">💡 МЕХАНИКА:</div>
          <div className="space-y-1">
            <div>🟢 Нажимай кнопку {state.itProject.miniGameComboTarget} раз подряд</div>
            <div>❌ Если пройдёшь мимо - КОМБО СБРАСЫВАЕТСЯ!</div>
            <div>🏆 Каждая ошибка требует разную комбо (2-3 раза)</div>
            <div>✨ Бонус за длинную комбо!</div>
          </div>
        </div>

        <button
          onClick={finishMiniGame}
          className="w-full p-3 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-bold transition"
        >
          ⏹️ ВЫХОД
        </button>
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
      <div className="bg-purple-900/30 p-3 rounded-lg border border-purple-700 text-xs text-purple-200">
        <div className="font-semibold mb-1">🎮 МИНИ-ИГРА КОМБО:</div>
        <div className="space-y-1 text-xs">
          <div>🎯 Лови ошибки подряд без пропусков!</div>
          <div>❌ Один пропуск = КОМБО ОБНУЛИЛАСЬ</div>
          <div>✨ Каждая ошибка требует 2-3 ловли</div>
          <div>🏆 Бонус очки за длинные комбо!</div>
        </div>
      </div>
    </div>
  );
}
