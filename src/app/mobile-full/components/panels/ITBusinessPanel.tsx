'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState } from 'react';

export default function ITBusinessPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [selectedType, setSelectedType] = useState<'app' | 'website' | null>(
    state.itProject.type !== 'none' ? (state.itProject.type as 'app' | 'website') : null
  );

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
      },
    });
    addLog(`✅ Начал разработку ${type === 'app' ? 'мобильного приложения' : 'веб-сайта'}!`);
  };

  const investInProject = (amount: number) => {
    if (!state.itProject.isActive) {
      addLog('❌ Сначала начните проект!');
      return;
    }

    if (state.money < amount) {
      addLog(`❌ Недостаточно денег! Нужно $${amount}`);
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
      },
    });
    addLog(`💰 Инвестировал $${amount}! Нанял специалистов - они исправили ${bugsFixedByInvestment} ошибок! Осталось: ${newBugs}`);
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
      },
    });
    addLog(`🔧 Работал над проектом! Исправил ${bugsFixed} ошибок${bonusFromInvestment > 0 ? ` (+${bonusFromInvestment} бонус)` : ''}. Осталось: ${newBugs}`);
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
    addLog('🎮 Запустил мини-игру отладки! Нажимай кнопки чтобы исправлять ошибки!');
  };

  const playMiniGame = () => {
    if (!state.itProject.inMiniGame) {
      startMiniGame();
      return;
    }

    // РАНДОМНАЯ УСПЕШНОСТЬ: 40-80% шанс исправить ошибку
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
      addLog(`✅ Поймал ошибку! (+1 очко) Осталось: ${newBugs}`);

      if (newBugs === 0) {
        addLog('🎉 ВСЕ ОШИБКИ ИСПРАВЛЕНЫ В МИНИ-ИГРЕ! 🎮');
      }
    } else {
      addLog('❌ Попал! Ошибка не исправилась. Попробуй ещё!');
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
    addLog(`🏁 Закончил мини-игру! Исправил ${state.itProject.miniGameScore} ошибок. Осталось: ${newBugs}`);
  };

  const randomSalePrice = (): number => {
    // 1000 до 100000
    const basePrice = Math.random() * 99000 + 1000;
    
    // Влияние дней: больше дней = выше цена (20% за 30 дней)
    const daysMultiplier = 1 + (Math.min(state.itProject.daysInDevelopment, 30) / 30) * 0.2;
    
    // Влияние ошибок: меньше ошибок = выше цена
    const bugsQuality = Math.max(0, state.itProject.bestBugsCount - state.itProject.bugs);
    const qualityMultiplier = 1 + (bugsQuality / state.itProject.bestBugsCount) * 0.3;
    
    // Влияние инвестиций: больше инвестиций = выше цена
    const investmentBonus = Math.round(state.itProject.investedAmount * 0.5);
    
    return Math.round((basePrice * daysMultiplier * qualityMultiplier) + investmentBonus);
  };

  const launchProject = () => {
    if (!state.itProject.isActive) {
      addLog('❌ Нет активного проекта!');
      return;
    }

    if (state.itProject.bugs > 10) {
      addLog(`❌ Слишком много ошибок! Осталось ${state.itProject.bugs}, нужно ≤10`);
      return;
    }

    if (state.itProject.daysInDevelopment < 10) {
      addLog('❌ Проект не готов! Нужно минимум 10 дней разработки');
      return;
    }

    // РАНДОМНЫЙ ВЫКУП: проверяем будет ли выкуп
    const hasAcquisition = Math.random() > 0.4; // 60% шанс выкупа
    
    if (hasAcquisition) {
      // ВЫКУП компании!
      const acquisitionPrice = randomSalePrice();
      
      setGameState({
        money: state.money + acquisitionPrice,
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
          sellPrice: acquisitionPrice,
          bestBugsCount: 0,
        },
      });
      
      const companySize = acquisitionPrice > 50000 ? '🏆 КРУПНАЯ' : acquisitionPrice > 20000 ? '🏢 СРЕДНЯЯ' : '💼 НЕБОЛЬШАЯ';
      addLog(`🎉 ВЫКУП! ${companySize} компания выкупила вашу разработку за $${acquisitionPrice}! 💰`);
      addLog(`✨ Инвестировано: $${state.itProject.investedAmount} | Прибыль: $${acquisitionPrice - state.itProject.investedAmount}`);
    } else {
      // БЕЗ ВЫКУПА - обычный запуск
      const profit = 1000 + Math.round(state.itProject.investedAmount * 3);

      setGameState({
        money: state.money + profit,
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
          isSoldOut: false,
          sellPrice: profit,
          bestBugsCount: 0,
        },
      });
      addLog(`🚀 Запустил ${state.itProject.type === 'app' ? 'приложение' : 'сайт'}! Стало хитом! 💸 Заработал $${profit}!`);
    }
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
          <div className="text-2xl font-bold text-purple-300 mb-4 text-center">🎮 МИНИ-ИГРА ОТЛАДКИ</div>
          
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-300 mb-2">Осталось ошибок: {state.itProject.miniGameBugs}</div>
              <div className="text-sm text-gray-300">Очки: {state.itProject.miniGameScore}</div>
            </div>

            <div className="h-12 bg-gray-800 rounded-lg border border-gray-600 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all"
                style={{ width: `${((state.itProject.miniGameScore) / Math.max(5, state.itProject.miniGameBugs)) * 100)}%` }}
              />
            </div>

            <button
              onClick={playMiniGame}
              className="w-full p-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg text-lg font-bold transition"
            >
              🎯 ПОЙМАЙ ОШИБКУ!
            </button>

            <button
              onClick={finishMiniGame}
              className="w-full p-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-xs transition"
            >
              ⏹️ Выход из мини-игры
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
            💻 {state.itProject.type === 'app' ? 'Мобильное приложение' : 'Веб-сайт'}
          </div>
          <div className="space-y-2">
            <div className="space-y-1 text-xs text-gray-300">
              <div>Дней разработки: <span className="font-bold text-yellow-300">{state.itProject.daysInDevelopment}</span></div>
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
              🎮 Мини-игра отладки ({state.itProject.bugs} ошибок)
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => investInProject(100)}
                disabled={state.money < 100}
                className="p-2 bg-green-700 hover:bg-green-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
              >
                💰 $100
              </button>
              <button
                onClick={() => investInProject(500)}
                disabled={state.money < 500}
                className="p-2 bg-green-700 hover:bg-green-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
              >
                💰 $500
              </button>
            </div>

            <button
              onClick={launchProject}
              disabled={state.itProject.bugs > 10 || state.itProject.daysInDevelopment < 10}
              className="w-full p-2 bg-yellow-700 hover:bg-yellow-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              🚀 Запустить (60% шанс выкупа!)
            </button>

            <button
              onClick={freezeProject}
              className={`w-full p-2 rounded text-xs font-semibold transition ${
                state.itProject.isFrozen
                  ? 'bg-orange-700 hover:bg-orange-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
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
              <div>Веб-сайт</div>
              <div className="text-gray-400 text-xs mt-1">30 ошибок</div>
            </button>
          </div>
        </div>
      )}

      {/* Last Sale Info */}
      {state.itProject.isSoldOut && (
        <div className="bg-green-900/30 p-4 rounded-lg border border-green-700">
          <div className="text-sm font-semibold text-green-300">✅ Последний проект выполнен!</div>
          <div className="text-xs text-gray-300 mt-2 space-y-1">
            <div>Типн: {state.itProject.type === 'app' ? 'Приложение' : 'Сайт'}</div>
            <div>Выручка: <span className="text-green-400 font-bold">${state.itProject.sellPrice}</span></div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-700 text-xs text-blue-200">
        <div className="font-semibold mb-1">💡 Стратегия ИТ:</div>
        <div className="space-y-1 text-xs">
          <div>✅ <strong>Инвестиции</strong> исправляют ошибки сразу!</div>
          <div>✅ <strong>Мини-игра</strong> интерактивная отладка</div>
          <div>✅ <strong>60% шанс выкупа</strong> вместо запуска</div>
          <div>✅ Цена выкупа зависит от: дней, качества, инвестиций</div>
          <div>✅ РандоМ: $1000 - $100000</div>
        </div>
      </div>
    </div>
  );
}
