'use client';

import { useState } from 'react';
import { useGameStore } from '../store';
import StatsPanel from './panels/StatsPanel';
import ExpandedActionsPanel from './panels/ExpandedActionsPanel';
import JobsPanel from './panels/JobsPanel';
import SkillsPanel from './panels/SkillsPanel';
import LogPanel from './panels/LogPanel';
import EventsPanel from './panels/EventsPanel';
import InventoryPanel from './panels/InventoryPanel';
import ShopPanel from './panels/ShopPanel';
import CharactersPanel from './panels/CharactersPanel';
import GoalsPanel from './panels/GoalsPanel';
import MapPanel from './panels/MapPanel';

const TABS = [
  { id: 'stats', label: '📊 Статус', icon: '📊' },
  { id: 'actions', label: '⚡ Действия', icon: '⚡' },
  { id: 'jobs', label: '💼 Работа', icon: '💼' },
  { id: 'events', label: '🎲 События', icon: '🎲' },
  { id: 'skills', label: '🎯 Навыки', icon: '🎯' },
  { id: 'inventory', label: '📦 Инвентарь', icon: '📦' },
  { id: 'shop', label: '🛒 Магазин', icon: '🛒' },
  { id: 'characters', label: '🤝 Товарищи', icon: '🤝' },
  { id: 'goals', label: '🏆 Цели', icon: '🏆' },
  { id: 'map', label: '🗺️ Карта', icon: '🗺️' },
  { id: 'log', label: '📝 Лог', icon: '📝' },
];

export default function GameUI({ onQuit }: { onQuit: () => void }) {
  const [activeTab, setActiveTab] = useState('stats');
  const { gameState, nextDay } = useGameStore();

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-3 border-b border-blue-700 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold">День {gameState.day}</h1>
          <div className="text-xs text-blue-300">${Math.round(gameState.money)}</div>
        </div>
        <button
          onClick={onQuit}
          className="text-xs px-3 py-1 bg-red-600 hover:bg-red-700 rounded transition"
        >
          Выход
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'stats' && <StatsPanel state={gameState} />}
        {activeTab === 'actions' && <ExpandedActionsPanel state={gameState} onNextDay={nextDay} />}
        {activeTab === 'jobs' && <JobsPanel state={gameState} />}
        {activeTab === 'events' && <EventsPanel state={gameState} />}
        {activeTab === 'skills' && <SkillsPanel state={gameState} />}
        {activeTab === 'inventory' && <InventoryPanel state={gameState} />}
        {activeTab === 'shop' && <ShopPanel state={gameState} />}
        {activeTab === 'characters' && <CharactersPanel state={gameState} />}
        {activeTab === 'goals' && <GoalsPanel state={gameState} />}
        {activeTab === 'map' && <MapPanel state={gameState} />}
        {activeTab === 'log' && <LogPanel />}
      </div>

      {/* Tabs */}
      <div className="grid gap-1 p-2 bg-gray-800 border-t border-gray-700" style={{ gridTemplateColumns: `repeat(${TABS.length}, 1fr)` }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-1.5 px-1 rounded text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <div className="text-sm">{tab.icon}</div>
            <div className="text-xs hidden sm:block">{tab.label.split(' ')[1]}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
