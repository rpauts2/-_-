'use client';

import { useState } from 'react';
import { useGameStore } from '../store';
import StatsPanel from './panels/StatsPanel';
import ActionsPanel from './panels/ActionsPanel';
import SkillsPanel from './panels/SkillsPanel';
import LogPanel from './panels/LogPanel';

const TABS = [
  { id: 'stats', label: '📊 Статус', icon: '📊' },
  { id: 'actions', label: '⚡ Действия', icon: '⚡' },
  { id: 'skills', label: '🎯 Навыки', icon: '🎯' },
  { id: 'log', label: '📝 Лог', icon: '📝' },
];

export default function GameUI({ onQuit }: { onQuit: () => void }) {
  const [activeTab, setActiveTab] = useState('stats');
  const { gameState, nextDay } = useGameStore();

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 border-b border-blue-700 flex justify-between items-center">
        <h1 className="text-xl font-bold">День {gameState.day}</h1>
        <button
          onClick={onQuit}
          className="text-sm px-3 py-1 bg-red-600 hover:bg-red-700 rounded transition"
        >
          Выход
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'stats' && <StatsPanel state={gameState} />}
        {activeTab === 'actions' && <ActionsPanel state={gameState} onNextDay={nextDay} />}
        {activeTab === 'skills' && <SkillsPanel state={gameState} />}
        {activeTab === 'log' && <LogPanel />}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-2 p-2 bg-gray-800 border-t border-gray-700">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-1 rounded text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {tab.icon}
            <div className="text-xs">{tab.label.split(' ')[1]}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
