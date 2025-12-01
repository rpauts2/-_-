'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from '../store';
import StatsPanel from './panels/StatsPanel';
import ExpandedActionsPanel from './panels/ExpandedActionsPanel';
import JobsPanel from './panels/JobsPanel';
import SkillsPanel from './panels/SkillsPanel';
import LogPanel from './panels/LogPanel';
import EventsAndConflictPanel from './panels/EventsAndConflictPanel';
import InventoryPanel from './panels/InventoryPanel';
import ShopPanel from './panels/ShopPanel';
import CharactersPanel from './panels/CharactersPanel';
import GoalsPanel from './panels/GoalsPanel';
import MapPanel from './panels/MapPanel';
import BusinessPanel from './panels/BusinessPanel';
import DarkBusinessPanel from './panels/DarkBusinessPanel';
import ITBusinessPanel from './panels/ITBusinessPanel';
import SchemePanel from './panels/SchemePanel';
import MarketEventsPanel from './panels/MarketEventsPanel';
import DebtPanel from './panels/DebtPanel';
import RealEstatePanel from './panels/RealEstatePanel';
import StoryPanel from './panels/StoryPanel';
import EnemiesPanel from './panels/EnemiesPanel';
import FactionsPanel from './panels/FactionsPanel';
import AchievementsPanel from './panels/AchievementsPanel';
import RandomEventModalMobile from './RandomEventModalMobile';
import ConflictModalMobile from './ConflictModalMobile';
import { randomEvents, conflictEvents } from '@/lib/game-data';
import type { RandomEvent, ConflictEvent } from '@/lib/types';

const TABS = [
  { id: 'story', label: '📖 Сюжет', icon: '📖' },
  { id: 'stats', label: '📊 Статус', icon: '📊' },
  { id: 'actions', label: '⚡ Действия', icon: '⚡' },
  { id: 'jobs', label: '💼 Работа', icon: '💼' },
  { id: 'events', label: '🎲 События & ⚔️ Конфликты', icon: '🎲' },
  { id: 'skills', label: '🎯 Навыки', icon: '🎯' },
  { id: 'inventory', label: '📦 Инвентарь', icon: '📦' },
  { id: 'shop', label: '🛒 Магазин', icon: '🛒' },
  { id: 'business', label: '🏢 Бизнес', icon: '🏢' },
  { id: 'itbusiness', label: '💻 ИТ', icon: '💻' },
  { id: 'darkbusiness', label: '🌑 Теневой бизнес', icon: '🌑' },
  { id: 'market', label: '🌍 Рынок', icon: '🌍' },
  { id: 'debt', label: '💳 Долги', icon: '💳' },
  { id: 'realestate', label: '🏠 Недвижимость', icon: '🏠' },
  { id: 'schemes', label: '🕵️ Аферы', icon: '🕵️' },
  { id: 'characters', label: '🤝 Товарищи', icon: '🤝' },
  { id: 'enemies', label: '👹 Враги', icon: '👹' },
  { id: 'factions', label: '🔴 Фракции', icon: '🔴' },
  { id: 'achievements', label: '🏆 Достижения', icon: '🏆' },
  { id: 'goals', label: '🎯 Цели', icon: '🎯' },
  { id: 'map', label: '🗺️ Карта', icon: '🗺️' },
  { id: 'log', label: '📝 Лог', icon: '📝' },
];

export default function GameUI({ onQuit }: { onQuit: () => void }) {
  const [activeTab, setActiveTab] = useState('stats');
  const { gameState, setGameState, nextDay } = useGameStore();
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<RandomEvent | null>(null);
  const [currentConflict, setCurrentConflict] = useState<ConflictEvent | null>(null);
  const [lastRandomTrigger, setLastRandomTrigger] = useState(0);

  // Победа при day >= 365
  if (gameState.day >= 365 && !gameState.victoryAnnounced && !showVictoryModal) {
    setShowVictoryModal(true);
  }

  // Случайный триггер событий и конфликтов
  useEffect(() => {
    if (gameState.day !== lastRandomTrigger) {
      setLastRandomTrigger(gameState.day);
      const rand = Math.random();
      
      // 40% шанс случайного события
      if (rand < 0.4 && randomEvents.length > 0) {
        const randomEvent = randomEvents[Math.floor(Math.random() * randomEvents.length)];
        setCurrentEvent(randomEvent);
      }
      // 30% шанс конфликта
      else if (rand < 0.7 && conflictEvents.length > 0) {
        const randomConflict = conflictEvents[Math.floor(Math.random() * conflictEvents.length)];
        setCurrentConflict(randomConflict);
      }
    }
  }, [gameState.day, lastRandomTrigger]);

  const handleEventChoice = (optionId: 'A' | 'B') => {
    if (!currentEvent) return;
    
    const option = optionId === 'A' ? currentEvent.optionA : currentEvent.optionB;
    const result = option.execute(gameState);
    
    setGameState(result.newState);
    setCurrentEvent(null);
  };

  const handleConflictChoice = (choiceId: string) => {
    if (!currentConflict) return;
    
    const choice = currentConflict.choices.find(c => c.id === choiceId);
    if (!choice) return;
    
    const result = choice.execute(gameState);
    setGameState(result.newState);
    setCurrentConflict(null);
  };

  const handleVictoryClose = () => {
    setGameState({ victoryAnnounced: true });
    setShowVictoryModal(false);
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 transition-all duration-300">
      {/* Случайное событие */}
      <RandomEventModalMobile 
        event={currentEvent}
        onChoiceA={() => handleEventChoice('A')}
        onChoiceB={() => handleEventChoice('B')}
      />

      {/* Конфликт */}
      <ConflictModalMobile 
        conflict={currentConflict}
        onChoice={handleConflictChoice}
        gameState={gameState}
      />

      {/* Победная модал */}
      {showVictoryModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gradient-to-b from-yellow-600 to-orange-700 p-8 rounded-2xl max-w-md text-center border-4 border-yellow-400 shadow-2xl">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-4xl font-black text-white mb-4">ПОБЕДА!</h2>
            <p className="text-lg text-yellow-100 mb-6">
              Прошел целый год жизни на улице! Ты доказал, что можешь выжить и преуспеть.
            </p>
            <p className="text-md text-yellow-50 mb-6">
              Деньги: <span className="font-bold text-3xl text-white">${Math.round(gameState.money)}</span>
            </p>
            <p className="text-sm text-yellow-100 mb-6">
              ✅ Но приключение продолжается! Ты можешь играть дальше, строить империю или выбрать свой путь.
            </p>
            <button
              onClick={handleVictoryClose}
              className="px-8 py-3 bg-gradient-to-r from-white to-yellow-100 text-orange-700 font-bold rounded-lg hover:shadow-lg transform hover:scale-105 transition"
            >
              🚀 Продолжить игру
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-gray-950 via-purple-900 to-blue-900 p-4 border-b-2 border-purple-700/50 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 hover:opacity-100 transition-opacity" />
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-400">
                🎮 День {gameState.day} {gameState.day >= 365 && '✅ ГОД+'}
              </h1>
              <div className="text-sm text-yellow-300 font-bold mt-1 flex items-center gap-1">
                💰 ${Math.round(gameState.money)}
                {gameState.money > 10000 && <span className="text-xs animate-bounce">💎</span>}
              </div>
            </div>
            <button
              onClick={onQuit}
              className="text-xs px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg transition font-bold text-white shadow-md hover:shadow-lg transform hover:scale-105"
            >
              🚪 Выход
            </button>
          </div>
          <div className="flex gap-3 text-xs font-semibold">
            <div className="px-3 py-1 bg-red-900/50 rounded-full border border-red-700/50">❤️ {Math.round(gameState.health)}/100</div>
            <div className="px-3 py-1 bg-orange-900/50 rounded-full border border-orange-700/50">🍽️ {Math.round(gameState.hunger)}/100</div>
            <div className="px-3 py-1 bg-purple-900/50 rounded-full border border-purple-700/50">🧠 {Math.round(gameState.motivation)}/100</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'story' && <StoryPanel state={gameState} />}
        {activeTab === 'stats' && <StatsPanel state={gameState} />}
        {activeTab === 'actions' && <ExpandedActionsPanel state={gameState} onNextDay={nextDay} />}
        {activeTab === 'jobs' && <JobsPanel state={gameState} />}
        {activeTab === 'events' && <EventsAndConflictPanel state={gameState} />}
        {activeTab === 'skills' && <SkillsPanel state={gameState} />}
        {activeTab === 'inventory' && <InventoryPanel state={gameState} />}
        {activeTab === 'shop' && <ShopPanel state={gameState} />}
        {activeTab === 'business' && <BusinessPanel state={gameState} />}
        {activeTab === 'itbusiness' && <ITBusinessPanel state={gameState} />}
        {activeTab === 'darkbusiness' && <DarkBusinessPanel state={gameState} />}
        {activeTab === 'market' && <MarketEventsPanel state={gameState} />}
        {activeTab === 'debt' && <DebtPanel state={gameState} />}
        {activeTab === 'realestate' && <RealEstatePanel state={gameState} />}
        {activeTab === 'schemes' && <SchemePanel state={gameState} />}
        {activeTab === 'characters' && <CharactersPanel state={gameState} />}
        {activeTab === 'enemies' && <EnemiesPanel state={gameState} />}
        {activeTab === 'factions' && <FactionsPanel state={gameState} />}
        {activeTab === 'achievements' && <AchievementsPanel state={gameState} />}
        {activeTab === 'goals' && <GoalsPanel state={gameState} />}
        {activeTab === 'map' && <MapPanel state={gameState} />}
        {activeTab === 'log' && <LogPanel />}
      </div>

      {/* Tabs */}
      <div className="grid gap-1 p-2 bg-gradient-to-r from-gray-900 to-gray-800 border-t-2 border-purple-700" style={{ gridTemplateColumns: `repeat(${TABS.length}, 1fr)` }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-1 rounded-lg text-xs font-bold transition transform ${
              activeTab === tab.id
                ? 'bg-gradient-to-b from-purple-600 to-purple-700 text-white shadow-lg scale-105'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
            }`}
          >
            <div className="text-lg mb-0.5">{tab.icon}</div>
            <div className="text-xs hidden sm:block leading-tight">{tab.label.split(' ')[1]}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
