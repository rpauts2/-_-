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

  const bugQuizzes = [
    { bug: 'null pointer exception', correct: 0, options: ['Проверить на null перед использованием', 'Увеличить буфер памяти', 'Перезагрузить сервер', 'Изменить переменную'] },
    { bug: 'infinite loop', correct: 1, options: ['Добавить delay', 'Добавить условие выхода', 'Увеличить мощность ПК', 'Удалить цикл'] },
    { bug: 'memory leak', correct: 2, options: ['Добавить комментарий', 'Переместить на другой сервер', 'Освободить неиспользуемую память', 'Увеличить ОЗУ'] },
    { bug: 'race condition', correct: 0, options: ['Добавить mutex/lock', 'Увеличить timeout', 'Переписать на другом языке', 'Удалить многопоток'] },
    { bug: 'out of bounds', correct: 2, options: ['Переименовать переменную', 'Увеличить массив', 'Проверить индекс перед доступом', 'Использовать другой язык'] },
  ];

  const startMiniGame = () => {
    if (state.itProject.bugs === 0) {
      addLog('❌ Нет ошибок для исправления!');
      return;
    }

    const quiz = bugQuizzes[Math.floor(Math.random() * bugQuizzes.length)];
    setGameState({
      itProject: {
        ...state.itProject,
        inMiniGame: true,
        miniGameBugs: state.itProject.bugs,
        miniGameScore: 0,
        miniGameCombo: Math.floor(Math.random() * bugQuizzes.length), // текущий квиз индекс
        miniGameMisses: 0,
      },
    });
    addLog(`🎮 CODE QUIZ: Найди правильное решение для ошибки "${quiz.bug}"!`);
  };

  const playMiniGame = (selectedOption: number) => {
    if (!state.itProject.inMiniGame) return;

    const quiz = bugQuizzes[Math.floor(Math.random() * bugQuizzes.length)];
    const isCorrect = selectedOption === quiz.correct;

    if (isCorrect) {
      const newBugs = Math.max(0, state.itProject.miniGameBugs - 1);
      const points = 50 + Math.random() * 50;

      setGameState({
        itProject: {
          ...state.itProject,
          miniGameBugs: newBugs,
          miniGameScore: state.itProject.miniGameScore + points,
          miniGameCombo: Math.floor(Math.random() * bugQuizzes.length),
        },
      });

      addLog(`✅ ПРАВИЛЬНО! +${Math.round(points)} очков! Осталось ошибок: ${newBugs}`);

      if (newBugs === 0) {
        addLog('🏆 ВСЕ ОШИБКИ ИСПРАВЛЕНЫ! ИДЕАЛЬНЫЙ ЗАПУСК!');
      }
    } else {
      const newMisses = state.itProject.miniGameMisses + 1;

      setGameState({
        itProject: {
          ...state.itProject,
          miniGameMisses: newMisses,
        },
      });
      addLog(`❌ НЕПРАВИЛЬНО! Правильный ответ: ${quiz.options[quiz.correct]} | Ошибок осталось: ${state.itProject.miniGameBugs}`);
    }
  };

  const finishMiniGame = () => {
    const bugsFixed = Math.max(0, state.itProject.bugs - state.itProject.miniGameBugs);
    const newBugs = state.itProject.miniGameBugs;

    setGameState({
      itProject: {
        ...state.itProject,
        inMiniGame: false,
        bugs: newBugs,
        miniGameBugs: 0,
        miniGameScore: 0,
        miniGameMisses: 0,
        investmentOfferDismissed: false,
      },
    });

    const stats = `🏁 ИТОГИ CODE QUIZ:
• Ошибок исправлено: ${bugsFixed}
• Ошибок осталось: ${newBugs}
• Очки: ${Math.round(state.itProject.miniGameScore)}`;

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

  // МИНИ-ИГРА CODE QUIZ
  if (state.itProject.inMiniGame) {
    const currentQuiz = bugQuizzes[state.itProject.miniGameCombo];
    const accuracy = state.itProject.miniGameMisses === 0 ? '100%' : Math.round((1 - state.itProject.miniGameMisses / (state.itProject.miniGameMisses + (state.itProject.bugs - state.itProject.miniGameBugs))) * 100) + '%';

    return (
      <div className="overflow-y-auto h-full p-4 space-y-4">
        <div className="bg-gradient-to-r from-cyan-900 to-blue-900 p-6 rounded-lg border-2 border-cyan-600">
          <div className="text-3xl font-bold text-cyan-300 mb-2 text-center">💻 CODE QUIZ</div>
          <div className="text-xs text-gray-400 text-center">ВЫБЕРИ ПРАВИЛЬНОЕ РЕШЕНИЕ!</div>
        </div>

        {/* СТАТИСТИКА */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-red-900/30 p-2 rounded border border-red-700">
            <div className="text-gray-400">Ошибок</div>
            <div className="font-bold text-red-400">{state.itProject.miniGameBugs}</div>
          </div>
          <div className="bg-green-900/30 p-2 rounded border border-green-700">
            <div className="text-gray-400">Правильно</div>
            <div className="font-bold text-green-400">{accuracy}</div>
          </div>
          <div className="bg-yellow-900/30 p-2 rounded border border-yellow-700">
            <div className="text-gray-400">Очки</div>
            <div className="font-bold text-yellow-400">{Math.round(state.itProject.miniGameScore)}</div>
          </div>
        </div>

        {/* ТЕКУЩАЯ ОШИБКА */}
        <div className="bg-gray-900 p-6 rounded-lg border-2 border-cyan-600">
          <div className="text-center mb-4">
            <div className="text-2xl font-bold text-cyan-300">🐛 {currentQuiz.bug}</div>
            <div className="text-xs text-gray-400 mt-2">Какое решение правильное?</div>
          </div>
        </div>

        {/* ВАРИАНТЫ ОТВЕТОВ */}
        <div className="space-y-2">
          {currentQuiz.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => playMiniGame(idx)}
              className="w-full p-4 bg-gray-800 hover:bg-gray-700 border-2 border-gray-700 hover:border-cyan-500 rounded-lg text-white text-sm transition-all transform hover:scale-105"
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">{['A', 'B', 'C', 'D'][idx]}</div>
                <div className="text-left">{option}</div>
              </div>
            </button>
          ))}
        </div>

        {/* СОВЕТ */}
        <div className="bg-cyan-900/30 p-3 rounded-lg border border-cyan-700 text-xs text-cyan-200">
          <div className="font-semibold mb-1">💡 ПОДСКАЗКА:</div>
          <div>Выбери решение которое лучше всего исправит ошибку "{currentQuiz.bug}"</div>
        </div>

        <button
          onClick={finishMiniGame}
          className="w-full p-3 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-bold transition"
        >
          ⏹️ ВЫХОД ИЗ CODE QUIZ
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
