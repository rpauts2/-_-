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
            <p>💼 Требуется: слушать предложение коллеги (после устройства на работу)</p>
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

    setGameState({
      money: state.money - amount,
      itProject: {
        ...state.itProject,
        investedAmount: state.itProject.investedAmount + amount,
      },
    });
    addLog(`💰 Инвестировал $${amount} в разработку!`);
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

    const bugsFixed = state.itProject.investedAmount > 5000 ? 5 : state.itProject.investedAmount > 2000 ? 3 : 1;
    const newBugs = Math.max(0, state.itProject.bugs - bugsFixed);

    setGameState({
      actionsLeft: state.actionsLeft - 1,
      itProject: {
        ...state.itProject,
        daysInDevelopment: state.itProject.daysInDevelopment + 1,
        bugs: newBugs,
      },
    });
    addLog(`🔧 Работал над проектом! Исправил ${bugsFixed} ошибок. Осталось: ${newBugs}`);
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

    const profit = Math.round(state.itProject.investedAmount * 2);

    setGameState({
      money: state.money + profit,
      itProject: {
        isActive: false,
        isFrozen: false,
        type: 'none',
        daysInDevelopment: 0,
        investedAmount: 0,
        bugs: 0,
      },
    });
    addLog(`🎉 Запустил ${state.itProject.type === 'app' ? 'приложение' : 'сайт'}! Получил $${profit}!`);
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

            {/* Readiness Bar */}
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

          {/* Project Controls */}
          <div className="space-y-2 mt-3">
            <button
              onClick={developProject}
              disabled={state.actionsLeft <= 0}
              className="w-full p-2 bg-blue-700 hover:bg-blue-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              🔧 Работать над проектом ({state.actionsLeft} действий)
            </button>
            <button
              onClick={() => investInProject(500)}
              disabled={state.money < 500}
              className="w-full p-2 bg-green-700 hover:bg-green-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              💰 Инвестировать $500
            </button>
            <button
              onClick={launchProject}
              disabled={state.itProject.bugs > 10 || state.itProject.daysInDevelopment < 10}
              className="w-full p-2 bg-yellow-700 hover:bg-yellow-600 disabled:bg-gray-700 text-white rounded text-xs font-semibold transition"
            >
              🚀 Запустить проект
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
      {!state.itProject.isActive && (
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

      {/* Tips */}
      <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-700 text-xs text-blue-200">
        <div className="font-semibold mb-1">💡 Разработка ИТ:</div>
        <div className="space-y-1">
          <div>1️⃣ Выберите тип проекта</div>
          <div>2️⃣ Инвестируйте деньги для ускорения</div>
          <div>3️⃣ Работайте над проектом (исправляйте ошибки)</div>
          <div>4️⃣ Запустите когда готов (≤10 ошибок, 10+ дней)</div>
          <div>5️⃣ Получите прибыль = 2x инвестированных денег</div>
        </div>
      </div>

      {/* Market Info */}
      <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 text-xs text-gray-300">
        <div className="font-semibold mb-1">📊 Рынок ИТ:</div>
        <div>Приложения: риск выше, но прибыль больше</div>
        <div>Сайты: разработка быстрее, меньше ошибок</div>
      </div>
    </div>
  );
}
