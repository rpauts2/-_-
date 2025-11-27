'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, Skill } from '@/lib/types';

const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);
const getXpToNextLevel = (level: number) => 100 * Math.pow(level, 1.5);

const getInitialSkill = (level = 1): Skill => {
    let xp = 0;
    let xpToNext = getXpToNextLevel(level);
    if (level > 1) for(let i = 1; i < level; i++) xp += getXpToNextLevel(i);
    return { level, xp, xpToNextLevel: xpToNext };
};

const getInitialState = (): GameState => ({
  day: 1, actionsLeft: 5, actionsUsedToday: 0, dailySalary: 0, accumulatedProfit: 0, health: 100, hunger: 50, hygiene: 20, money: 25, motivation: 40,
  inventory: [], isGameOver: false, gameoverMessage: '',
  dexterity: getInitialSkill(), charisma: getInitialSkill(), intelligence: getInitialSkill(),
  weather: 'Солнечно', policeAttention: 0, permanentPoliceAttention: 0,
  newspaperDays: 0, hostelDays: 0, hasJob: false, hasPhone: false, hasPassport: false,
  hasKnife: false, hasGun: false, hasAK47: false, hasCar: false, hasHelicopter: false,
  hasRentedApartment: false, hasApartment: false, hasRentedOffice: false, hasOffice: false,
  hasDiploma: false, hasPersonalChef: false, hasGymMembership: false, hasFullInsurance: false,
  addictionLevel: 0, addictionType: 'none', addictionCounter: 0, lastAddictionUseDay: 0,
  injury: 'none', injuryDaysLeft: 0, storage: { money: 0, items: [] },
  jobApplication: { jobId: '', dayApplied: 0 } as any, interviewCooldownUntil: 0, name: 'Игрок', origin: 'worker',
  activeConflict: null as any, factionRelations: { bandits: 0, police: 0 },
  companions: [
    { id: 'vasya', name: 'Бомж Васек', isRecruited: false, fedCount: 0, questActive: false, questCompleted: false, permanentBonus: false },
    { id: 'colleague', name: 'Коллега', isRecruited: false, loyalty: 0, isPartner: false, lastMetDay: -7 }
  ],
  metColleague: false, hasDarkBusiness: false, darkBusinessType: 'none', isDarkBusinessPaused: false,
  darkBusinessInventory: 0, darkBusinessCouriers: 0,
  itProject: { isActive: false, isFrozen: false, type: 'none', daysInDevelopment: 0, investedAmount: 0, bugs: 0 },
  company: null, competitors: [], portfolio: {}, activeScheme: null,
  drugPrice: 50, weaponPrice: 100, taxRisk: 0, daysWorkedOffice: 0,
  inJail: false, daysInJail: 0, loanSharkDebt: 0, daysSinceLoanSharkPayment: 0, bankLoanDebt: 0,
  activeGift: null, temporaryIncomeBoost: null, daysWithoutFood: 0, deathByStarvationIn: -1, lastStoryEventDay: 0,
});

interface GameStore {
  gameState: GameState;
  log: string[];
  setGameState: (state: Partial<GameState>) => void;
  addLog: (msg: string) => void;
  addXP: (skill: 'dexterity' | 'charisma' | 'intelligence', amount: number) => void;
  nextDay: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set: any, get: any) => ({
      gameState: getInitialState(),
      log: ['День 1: Начало игры!'],
      setGameState: (newState: any) => set((s: any) => ({ gameState: { ...s.gameState, ...newState } })),
      addLog: (msg: any) => set((s: any) => ({ log: [...s.log, `День ${s.gameState.day}: ${msg}`] })),
      addXP: (skill: any, amount: any) => set((s: any) => {
        const skillData = s.gameState[skill];
        const newXp = skillData.xp + amount;
        if (newXp >= skillData.xpToNextLevel) {
          const newLevel = skillData.level + 1;
          return {
            gameState: {
              ...s.gameState,
              [skill]: {
                level: newLevel,
                xp: newXp - skillData.xpToNextLevel,
                xpToNextLevel: 100 * Math.pow(newLevel, 1.5),
              }
            },
            log: [...s.log, `🎉 Уровень ${newLevel}!`]
          };
        }
        return { gameState: { ...s.gameState, [skill]: { ...skillData, xp: newXp } } };
      }),
      nextDay: () => set((s: any) => {
        const profit = s.gameState.company ? Math.round(s.gameState.company.capital * 0.05) : 0;
        return {
          gameState: {
            ...s.gameState,
            day: s.gameState.day + 1,
            actionsUsedToday: 0,
            dailySalary: 0,
            accumulatedProfit: s.gameState.accumulatedProfit + profit,
            health: clamp(s.gameState.health - 5, 0, 100),
            hygiene: clamp(s.gameState.hygiene - 3, 0, 100),
            motivation: clamp(s.gameState.motivation - 2, 0, 100),
            hunger: clamp(s.gameState.hunger + 5, 0, 100),
          }
        };
      }),
      reset: () => set(() => ({ gameState: getInitialState(), log: ['День 1: Начало игры!'] })),
    }),
    { name: 'bomzh-simulator' }
  )
);
