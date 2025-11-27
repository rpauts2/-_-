'use client';

import { useGameStore } from '../store';
import type { GameState } from '@/lib/types';

const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);

export const useGameLogic = () => {
  const store = useGameStore();

  const workDay = () => {
    if (!store.gameState.hasJob) {
      store.addLog('⚠️ У тебя нет работы! Найди её сначала.');
      return;
    }
    const salary = 50 + store.gameState.charisma.level * 2;
    store.setGameState({
      money: store.gameState.money + salary,
      health: clamp(store.gameState.health - 15, 0, 100),
      motivation: clamp(store.gameState.motivation - 10, 0, 100),
    });
    store.addXP('dexterity', 10);
    store.addLog(`💼 Работал! Получил $${salary}`);
  };

  const rest = () => {
    store.setGameState({
      health: clamp(store.gameState.health + 25, 0, 100),
      motivation: clamp(store.gameState.motivation + 15, 0, 100),
    });
    store.addLog('😴 Хорошо отдохнул!');
  };

  const buyJob = () => {
    if (store.gameState.money < 100) {
      store.addLog('💰 Недостаточно денег! Нужно $100.');
      return;
    }
    store.setGameState({
      money: store.gameState.money - 100,
      hasJob: true,
    });
    store.addLog('✅ Нашел работу!');
  };

  const trainSkill = (skill: 'dexterity' | 'charisma' | 'intelligence') => {
    const names = { dexterity: 'Ловкость', charisma: 'Харизма', intelligence: 'Интеллект' };
    store.setGameState({
      motivation: clamp(store.gameState.motivation - 5, 0, 100),
      health: clamp(store.gameState.health - 5, 0, 100),
    });
    const xpGain = 20 + store.gameState.motivation;
    store.addXP(skill, xpGain);
    store.addLog(`🎯 Тренировал ${names[skill]} (+${Math.round(xpGain)} XP)`);
  };

  const executeRandomEvent = () => {
    const events = [
      { text: '🎲 Нашел $50 на улице!', money: 50 },
      { text: '🍕 Люди поделились едой', hunger: -20 },
      { text: '💪 Подтянулся', health: 10 },
      { text: '😷 Заболел', health: -20 },
      { text: '🎭 Встретил персонажа', motivation: 15 },
      { text: '😢 Плохой день', motivation: -15 },
    ];
    const e = events[Math.floor(Math.random() * events.length)];
    const newState: Partial<GameState> = {};
    if ('money' in e) newState.money = (store.gameState.money || 0) + (e.money || 0);
    if ('health' in e) newState.health = clamp((store.gameState.health || 0) + (e.health || 0), 0, 100);
    if ('motivation' in e) newState.motivation = clamp((store.gameState.motivation || 0) + (e.motivation || 0), 0, 100);
    if ('hunger' in e) newState.hunger = clamp((store.gameState.hunger || 0) + (e.hunger || 0), 0, 100);
    store.setGameState(newState);
    store.addLog(e.text);
  };

  return { workDay, rest, buyJob, trainSkill, executeRandomEvent };
};
