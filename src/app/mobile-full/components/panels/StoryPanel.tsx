'use client';

import type { GameState } from '@/lib/types';

const actDescriptions = {
  act1: {
    title: '🏚️ АКТ 1: Выживание',
    desc: 'Дни 1-15: Борись за выживание. Каждый день - вызов.',
    progress: 'Собери $500 для первой аренды',
  },
  act2: {
    title: '🏠 АКТ 2: Восстановление',
    desc: 'Дни 16-40: Ты восстанавливаешься. Квартира, работа, отношения.',
    progress: 'Найди работу и снимай жилье',
  },
  act3: {
    title: '📈 АКТ 3: Восхождение',
    desc: 'Дни 41-70: Начинаешь подниматься. Бизнес или аферы.',
    progress: 'Создай компанию или аферу',
  },
  act4: {
    title: '🎭 АКТ 4: Финал',
    desc: 'Дни 71+: Твой выбор определит концовку!',
    progress: 'Выбери свой путь',
  },
};

const endings = {
  criminal: { emoji: '🔴', title: 'КРИМИНАЛЬНЫЙ БОСС', desc: 'Ты стал главарем криминального мира!' },
  legitimate: { emoji: '🟢', title: 'УВАЖАЕМЫЙ ЧЕЛОВЕК', desc: 'Ты легально поднялся в обществе!' },
  rich: { emoji: '💎', title: 'МИЛЛИОНЕР', desc: 'Деньги - твоя главная награда!' },
  balanced: { emoji: '⚖️', title: 'БАЛАНС', desc: 'Ты нашел баланс во всем!' },
  homeless: { emoji: '⚫', title: 'БОМЖ', desc: 'Ты остался там, где начал...' },
};

export default function StoryPanel({ state }: { state: GameState }) {
  const act = actDescriptions[state.storyAct as keyof typeof actDescriptions];
  const ending = endings[state.endingReached as keyof typeof endings];

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Текущий акт */}
      <div className={`p-4 rounded-lg border-2 ${
        state.storyAct === 'act1' ? 'bg-red-900/50 border-red-700' :
        state.storyAct === 'act2' ? 'bg-blue-900/50 border-blue-700' :
        state.storyAct === 'act3' ? 'bg-yellow-900/50 border-yellow-700' :
        'bg-purple-900/50 border-purple-700'
      }`}>
        <div className="text-lg font-bold mb-2">{act.title}</div>
        <div className="text-sm text-gray-300 mb-2">{act.desc}</div>
        <div className="text-xs text-gray-400">📍 День {state.day}/90 - {act.progress}</div>
      </div>

      {/* Отношения */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
          <div className="text-xs font-semibold text-yellow-300">🧔 Васька</div>
          <div className="text-xs text-gray-400 mt-1">Отношения: {state.vasyaRelationship}%</div>
          <div className="w-full bg-black/30 h-2 rounded mt-1">
            <div className="bg-yellow-500 h-full rounded" style={{width: `${Math.max(0, state.vasyaRelationship)}%`}} />
          </div>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
          <div className="text-xs font-semibold text-blue-300">👔 Коллега</div>
          <div className="text-xs text-gray-400 mt-1">Отношения: {state.colleagueRelationship}%</div>
          <div className="w-full bg-black/30 h-2 rounded mt-1">
            <div className="bg-blue-500 h-full rounded" style={{width: `${Math.max(0, state.colleagueRelationship)}%`}} />
          </div>
        </div>
      </div>

      {/* Концовка */}
      {state.endingReached !== 'none' && (
        <div className="p-4 rounded-lg border-2 border-green-600 bg-green-900/50">
          <div className="text-2xl mb-2">{ending.emoji}</div>
          <div className="font-bold text-green-300">{ending.title}</div>
          <div className="text-sm text-gray-300 mt-2">{ending.desc}</div>
          <div className="text-xs text-gray-400 mt-2">✅ КОНЕЦ ИГРЫ ДОСТИГНУТ</div>
        </div>
      )}

      {/* Справка */}
      <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-xs text-gray-300 space-y-1">
        <div className="font-semibold">📖 Система актов:</div>
        <div>🏚️ Акт 1 (дни 1-15): Выживание</div>
        <div>🏠 Акт 2 (дни 16-40): Восстановление</div>
        <div>📈 Акт 3 (дни 41-70): Восхождение</div>
        <div>🎭 Акт 4 (дни 71+): Финал - выбирай свой путь!</div>
      </div>
    </div>
  );
}
