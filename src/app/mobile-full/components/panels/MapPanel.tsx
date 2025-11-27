'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';

interface Location {
  id: string;
  name: string;
  icon: string;
  description: string;
  benefits: string[];
}

const locations: Location[] = [
  {
    id: 'park',
    name: 'Парк',
    icon: '🌳',
    description: 'Спокойное место для отдыха',
    benefits: ['Восстанавливает психику', 'Встреча с интересными людьми'],
  },
  {
    id: 'metro',
    name: 'Метро',
    icon: '🚇',
    description: 'Подземное убежище',
    benefits: ['Безопасное место для ночлега', 'Возможность попрошайничества'],
  },
  {
    id: 'temple',
    name: 'Дверь храма',
    icon: '⛪',
    description: 'Священное место',
    benefits: ['Духовное восстановление', 'Благотворительная помощь'],
  },
  {
    id: 'restaurant',
    name: 'Ресторан',
    icon: '🍽️',
    description: 'Место изобилия',
    benefits: ['Работа помощником на кухне', 'Остатки хорошей еды'],
  },
  {
    id: 'bank',
    name: 'Банк',
    icon: '🏦',
    description: 'Хранилище богатства',
    benefits: ['Заём денег', 'Работа охранником'],
  },
  {
    id: 'office',
    name: 'Офис',
    icon: '🏢',
    description: 'Место деловых людей',
    benefits: ['Фриланс работа', 'Встреча коллег'],
  },
  {
    id: 'market',
    name: 'Рынок',
    icon: '🛍️',
    description: 'Место торговцев и барыг',
    benefits: ['Продать собранные вещи', 'Найти хорошую сделку'],
  },
  {
    id: 'warehouse',
    name: 'Склад',
    icon: '📦',
    description: 'Пустой промышленный объект',
    benefits: ['Найти ценный хлам', 'Место для хранения'],
  },
];

export default function MapPanel({ state }: { state: GameState }) {
  const { addLog } = useGameStore();

  const visitLocation = (location: Location) => {
    addLog(`📍 Ты пошёл в ${location.name}...`);
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 rounded-lg border border-blue-700">
        <div className="text-sm font-semibold text-blue-300 mb-1">🗺️ Карта Города</div>
        <p className="text-xs text-gray-300">День {state.day} | Посещай локации для разных действий</p>
      </div>

      {/* Locations Grid */}
      <div className="grid grid-cols-2 gap-2">
        {locations.map(location => (
          <button
            key={location.id}
            onClick={() => visitLocation(location)}
            className="p-3 rounded-lg bg-gradient-to-br from-gray-800 to-gray-700 border border-gray-600 hover:border-gray-500 hover:from-gray-700 hover:to-gray-600 transition text-left"
          >
            <div className="text-3xl mb-1">{location.icon}</div>
            <div className="font-semibold text-sm mb-1">{location.name}</div>
            <div className="text-xs text-gray-400">{location.description}</div>
          </button>
        ))}
      </div>

      {/* Location Details */}
      <div className="bg-gradient-to-r from-purple-900 to-purple-800 p-4 rounded-lg border border-purple-700 space-y-3">
        <h3 className="font-semibold text-purple-300 mb-3">📋 О каждой локации:</h3>

        <div className="space-y-2">
          {locations.map(location => (
            <div key={location.id} className="bg-black/30 p-2 rounded text-xs">
              <div className="flex items-start gap-2">
                <span className="text-lg">{location.icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-300">{location.name}</div>
                  <div className="text-gray-400 mt-1">
                    {location.benefits.map((benefit, i) => (
                      <div key={i}>✓ {benefit}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-xs space-y-2">
        <h3 className="font-semibold text-gray-300 mb-2">💡 Советы:</h3>
        <div className="text-gray-400 space-y-1">
          <div>• Каждая локация открывает новые действия</div>
          <div>• Посещай разные места для разнообразия</div>
          <div>• Некоторые места опаснее других</div>
          <div>• В будущих обновлениях будут события в локациях!</div>
        </div>
      </div>
    </div>
  );
}
