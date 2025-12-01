'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, Skill } from '@/lib/types';
import { randomEvents, marketEvents } from '@/lib/game-data';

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
  newspaperDays: 0, hostelDays: 0, hasJob: false, lastSalaryDay: 0, hasPhone: false, hasPassport: false,
  hasKnife: false, hasGun: false, hasAK47: false, hasCar: false, hasHelicopter: false,
  hasRentedApartment: false, hasApartment: false, hasRentedOffice: false, hasOffice: false,
  hasDiploma: false, hasPersonalChef: false, hasGymMembership: false, hasFullInsurance: false,
  addictionLevel: 0, addictionType: 'none', addictionCounter: 0, lastAddictionUseDay: 0,
  injury: 'none', injuryDaysLeft: 0, storage: { money: 0, items: [] },
  jobApplication: { jobId: '', dayApplied: 0 } as any, interviewCooldownUntil: 0, name: 'Игрок', origin: 'worker',
  activeConflict: null as any, factionRelations: { bandits: 0, police: 0 },
  companions: [
    { id: 'vasya', name: 'Бомж Васек', isRecruited: false, fedCount: 0, questActive: false, questCompleted: false, permanentBonus: false }
  ],
  vasyaEventTriggered: false, hasDarkBusiness: false, hasITBusiness: false, darkBusinessType: 'none', isDarkBusinessPaused: false,
  darkBusinessInventory: 0, darkBusinessCouriers: 0, darkBusinessLastPoliceBust: 0, darkBusinessCompetitorRisk: 0, darkBusinessLastSaleRisk: 0,
  itProject: { isActive: false, isFrozen: false, type: 'none', daysInDevelopment: 0, investedAmount: 0, bugs: 0, inMiniGame: false, miniGameBugs: 0, miniGameScore: 0, miniGameCombo: 0, miniGameComboTarget: 2, miniGameMisses: 0, miniGameMaxCombo: 0, isSoldOut: false, sellPrice: 0, bestBugsCount: 0, currentInvestmentOffer: null, investmentOfferDismissed: false },
  company: null, competitors: [], portfolio: {}, activeScheme: null,
  drugPrice: 50, weaponPrice: 100, taxRisk: 0, daysWorkedOffice: 0,
  inJail: false, daysInJail: 0, loanSharkDebt: 0, daysSinceLoanSharkPayment: 0, bankLoanDebt: 0,
  lastEventDay: 0, lastConflictDay: 0, lastMarketEventDay: 0,
  activeGift: null, temporaryIncomeBoost: null, daysWithoutFood: 0, deathByStarvationIn: -1, lastStoryEventDay: 0,
  storyAct: 'act1', vasyaRelationship: 0, endingReached: 'none', victoryAnnounced: false,
  lastActions: [], criminalPoints: 0, legalPoints: 0,
  enemies: [], totalWealthLost: 0,
  currentAlly: 'none', banditsReputation: 0, policeReputation: 0, factionMissions: 0,
  easterEggs: [], eastereggCounter: 0,
  cinematicEvents: [],
  achievements: [
    { id: 'first_money', name: '💰 Первый заработок', desc: 'Заработал $100', unlocked: false },
    { id: 'millionaire', name: '💎 Миллионер', desc: 'Заработал $1,000,000', unlocked: false },
    { id: 'enemy_defeated', name: '⚔️ Враг побежден', desc: 'Враг был нейтрализован фракцией', unlocked: false },
    { id: 'faction_master', name: '🔴 Мастер фракции', desc: 'Репутация в фракции > 90', unlocked: false },
    { id: 'all_skills', name: '🧠 Все навыки', desc: 'Все навыки достигли уровня 5+', unlocked: false },
    { id: 'both_companions', name: '🤝 Оба товарища', desc: 'Нанял обоих товарищей', unlocked: false },
    { id: 'legend', name: '👑 ЛЕГЕНДА', desc: 'Достигнул СКРЫТУЮ концовку Legend', unlocked: false },
    { id: 'hermit', name: '🧘 Отшельник', desc: 'Достигнул СКРЫТУЮ концовку Hermit', unlocked: false },
  ],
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
      setGameState: (newState: any) => set((s: any) => {
        // Если company явно передана, используй её (даже если null)
        let company = s.gameState.company;
        if (newState.hasOwnProperty('company')) {
          company = newState.company ? { ...s.gameState.company, ...newState.company } : null;
        }
        // Если itProject явно передана, используй её (даже если partial update)
        let itProject = s.gameState.itProject;
        if (newState.hasOwnProperty('itProject')) {
          itProject = newState.itProject ? { ...s.gameState.itProject, ...newState.itProject } : s.gameState.itProject;
        }
        return {
          gameState: { 
            ...s.gameState, 
            ...newState,
            company,
            itProject
          } 
        };
      }),
      addLog: (msg: any) => set((s: any) => {
        const logEntry = `${msg}`;
        return { log: [...s.log, logEntry] };
      }),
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
        const logs = s.log ? [...s.log] : [];
        const newState = { ...s.gameState };
        
        // ИНИЦИАЛИЗАЦИЯ НЕДОСТАЮЩИХ ФЛАГОВ (для старых сохранений)
        if (newState.vasyaEventTriggered === undefined) newState.vasyaEventTriggered = false;
        if (newState.lastEventDay === undefined) newState.lastEventDay = 0;
        if (newState.lastConflictDay === undefined) newState.lastConflictDay = 0;
        if (newState.lastMarketEventDay === undefined) newState.lastMarketEventDay = 0;
        if (newState.hasITBusiness === undefined) newState.hasITBusiness = false;
        if (newState.itProject === undefined) newState.itProject = { isActive: false, isFrozen: false, type: 'none', daysInDevelopment: 0, investedAmount: 0, bugs: 0, inMiniGame: false, miniGameBugs: 0, miniGameScore: 0, miniGameCombo: 0, miniGameComboTarget: 2, miniGameMisses: 0, miniGameMaxCombo: 0, isSoldOut: false, sellPrice: 0, bestBugsCount: 0, currentInvestmentOffer: null, investmentOfferDismissed: false };
        
        // Бизнес прибыль + логика конкурентов + ДИВИДЕНДЫ
        if (newState.company) {
          let dividends = 0;
          
          // КОНКУРЕНТЫ С РАЗНЫМИ СТРАТЕГИЯМИ
          if (newState.company.competitors && newState.company.competitors.length > 0) {
            newState.company.competitors = newState.company.competitors.map((comp: any) => {
              const compType = comp.type || 'moderate';
              
              // РАЗНАЯ ЛОГИКА РОСТА ДЛЯ РАЗНЫХ ТИПОВ
              let profitMultiplier = 1;
              let priceChange = 0;
              let shareChange = 0;
              
              if (compType === 'aggressive') {
                // 🔴 АГРЕССИВНЫЙ: быстро растет, снижает цены, захватывает долю
                profitMultiplier = 1.1; // +10% доход
                priceChange = Math.random() > 0.7 ? -2 : (Math.random() > 0.5 ? 1 : -1);
                shareChange = Math.random() < 0.7 ? 2 : -1;
              } else if (compType === 'moderate') {
                // 🟡 УМЕРЕННЫЙ: стабильный рост
                profitMultiplier = 1.0; // 0% бонус
                priceChange = Math.random() > 0.5 ? 1 : -1;
                shareChange = Math.random() < 0.5 ? 1 : -1;
              } else if (compType === 'defensive') {
                // 🟢 ЗАЩИТНЫЙ: держит цены высоко, теряет долю
                profitMultiplier = 0.95; // -5% штраф за высокие цены
                priceChange = Math.random() < 0.3 ? 2 : 1; // высокие цены
                shareChange = Math.random() > 0.7 ? -2 : -1;
              }
              
              const compProfit = Math.round(comp.capital * 0.05 * profitMultiplier);
              const newCapital = Math.max(comp.capital + compProfit, 10000);
              const newPrice = Math.max(50, Math.min(200, comp.price + priceChange));
              const newShare = Math.max(10, Math.min(45, comp.marketShare + shareChange));
              
              // ДИВИДЕНДЫ за владение акциями
              if ((comp.playerOwnershipPercent || 0) > 0) {
                const playerDividend = Math.round(compProfit * (comp.playerOwnershipPercent / 100));
                dividends += playerDividend;
              }
              
              return { 
                ...comp, 
                capital: newCapital, 
                price: newPrice, 
                marketShare: newShare,
                type: compType
              };
            });
            
            if (dividends > 0) {
              logs.push(`День ${newState.day}: 💸 Дивиденды от акций: +$${dividends}`);
              newState.money = newState.money + dividends;
            }
          }

          // РАСЧЕТ ДОЛИ РЫНКА ИГРОКА (динамическая!)
          const playerPrice = newState.company.price || 100;
          const avgCompetitorPrice = newState.company.competitors && newState.company.competitors.length > 0
            ? Math.round(newState.company.competitors.reduce((sum: number, c: any) => sum + c.price, 0) / newState.company.competitors.length)
            : 100;
          
          // Если цена низкая = большая доля, если высокая = маленькая доля
          const priceDifference = avgCompetitorPrice - playerPrice;
          let playerMarketShare = 25; // базовая доля
          if (priceDifference > 10) playerMarketShare = 35;
          else if (priceDifference > 5) playerMarketShare = 30;
          else if (priceDifference < -10) playerMarketShare = 15;
          else if (priceDifference < -5) playerMarketShare = 20;
          
          newState.company.marketShare = playerMarketShare;

          // ПРИБЫЛЬ = капитал × 0.05 × цена × доля × сотрудники × филиалы × маркетинг × R&D
          const priceMultiplier = playerPrice / 100;
          const marketShareMultiplier = playerMarketShare / 25;
          const employeeBonus = 1 + (((newState.company.employees || 1) - 1) * 0.1);
          const branchBonus = 1 + (((newState.company.branches || 1) - 1) * 0.05);
          const marketingBonus = (newState.company.marketingDaysLeft || 0) > 0 ? 1.08 : 1;
          const rdBonus = 1 + ((newState.company.rdLevel || 0) * 0.03);
          const profit = Math.round(newState.company.capital * 0.05 * priceMultiplier * marketShareMultiplier * employeeBonus * branchBonus * marketingBonus * rdBonus);
          
          // Зарплата сотрудников
          const employeeSalary = (newState.company.employeeSalaryPerDay || 0);
          newState.money = Math.max(0, newState.money - employeeSalary);
          if (employeeSalary > 0) {
            logs.push(`День ${newState.day}: 💸 Выплатил зарплату сотрудникам: -$${employeeSalary}`);
          }
          
          // Процент по кредиту (10% в месяц = 0.33% в день)
          if ((newState.company.bankLoanDebt || 0) > 0) {
            const dailyInterest = Math.round((newState.company.bankLoanDebt || 0) * 0.0033);
            newState.company.bankLoanDebt = (newState.company.bankLoanDebt || 0) + dailyInterest;
            newState.money = Math.max(0, newState.money - dailyInterest);
            logs.push(`День ${newState.day}: 🏦 Банк начислил проценты: -$${dailyInterest}`);
          }
          
          // ПАССИВНЫЙ ДОХОД ОТ ФРАНШИЗ
          const franchiseIncome = (newState.company.franchiseIncome || 0);
          newState.money = newState.money + franchiseIncome;
          if (franchiseIncome > 0) {
            logs.push(`День ${newState.day}: 🤝 Франшизы принесли: +$${Math.round(franchiseIncome)}`);
          }
          
          newState.accumulatedProfit = newState.accumulatedProfit + profit;
          logs.push(`День ${newState.day}: 💰 Бизнес принес $${profit} (доля: ${playerMarketShare}%, филиалы: ${newState.company.branches || 1}, франшизы: ${newState.company.franchises || 0})`);
          
          // Уменьшаем дни маркетинга
          if ((newState.company.marketingDaysLeft || 0) > 0) {
            newState.company.marketingDaysLeft = (newState.company.marketingDaysLeft || 0) - 1;
            
            // Маркетинг добавляет долю рынка
            const marketingBoost = 5 + Math.random() * 5;
            newState.company.marketShare = Math.min(40, (newState.company.marketShare || 25) + marketingBoost / 100);
            
            if ((newState.company.marketingDaysLeft || 0) === 0) {
              logs.push(`День ${newState.day}: 📢 Рекламная кампания завершена!`);
            }
          }
          
          // ВРАЖДЕБНОЕ ПОГЛОЩЕНИЕ (раз в 10-15 дней, если репутация < 30)
          if (!newState.company.hostileOfferActive && Math.random() < 0.15 && (newState.company.reputation || 0) < 30) {
            const offerAmount = Math.round(newState.company.capital * 0.4);
            newState.company.hostileOfferActive = true;
            newState.company.hostileOfferAmount = offerAmount;
            logs.push(`День ${newState.day}: ⚠️ ВРАЖДЕБНОЕ ПРЕДЛОЖЕНИЕ! Конкурент хочет купить компанию за $${offerAmount}`);
          }

          // РЫНОЧНЫЕ СОБЫТИЯ (раз в 2-5 дней)
          if (newState.day - (newState.lastMarketEventDay || 0) >= (Math.random() > 0.5 ? 2 : 4) && Math.random() < 0.6) {
            const event = marketEvents[Math.floor(Math.random() * marketEvents.length)];
            newState.lastMarketEventDay = newState.day;
            
            let isAffected = false;
            if (event.type === 'all') {
              isAffected = true;
            } else if (event.type === 'sector' && event.sectorId === newState.company.id) {
              isAffected = true;
            }
            
            if (isAffected) {
              let capitalChange = Math.round(newState.company.capital * event.effect);
              // СТРАХОВКА СНИЖАЕТ УРОН НА 20%
              if (newState.company.insuranceActive) {
                capitalChange = Math.round(capitalChange * 0.8);
                logs.push(`День ${newState.day}: 🛡️ Страховка активна! Урон снижен на 20%`);
              }
              newState.company.capital = Math.max(0, newState.company.capital + capitalChange);
              logs.push(`День ${newState.day}: 📊 ${event.text} Капитал: ${capitalChange >= 0 ? '+' : ''}$${capitalChange}`);
            }
          }
        } else {
          const profit = 0;
          newState.accumulatedProfit = newState.accumulatedProfit + profit;
        }
        
        // Долги - Банк (10% в месяц = 0.33% в день)
        if (newState.bankLoanDebt > 0) {
          const bankInterest = Math.round(newState.bankLoanDebt * 0.003);
          newState.bankLoanDebt += bankInterest;
          logs.push(`День ${newState.day}: 🏦 Банк начислил $${bankInterest} процентов`);
        }
        
        // Долги - Ростовщик (30% в неделю = 4.3% в день)
        if (newState.loanSharkDebt > 0) {
          newState.daysSinceLoanSharkPayment += 1;
          const sharkInterest = Math.round(newState.loanSharkDebt * 0.043);
          newState.loanSharkDebt += sharkInterest;
          logs.push(`День ${newState.day}: 💸 Ростовщик начислил $${sharkInterest} (дней без платежа: ${newState.daysSinceLoanSharkPayment})`);
          
          if (newState.daysSinceLoanSharkPayment > 14) {
            logs.push(`День ${newState.day}: ⚠️ ВНИМАНИЕ! Ростовщик требует немедленного платежа!`);
          }
        }
        
        // Аренда - квартира $500 в месяц
        if (newState.hasRentedApartment && newState.day % 30 === 0) {
          newState.money = Math.max(0, newState.money - 500);
          logs.push(`День ${newState.day}: 🏘️ Оплатил аренду квартиры $500`);
        }
        
        // Аренда - офис $2k в месяц
        if (newState.hasRentedOffice && newState.day % 30 === 0) {
          newState.money = Math.max(0, newState.money - 2000);
          logs.push(`День ${newState.day}: 🏗️ Оплатил аренду офиса $2000`);
        }

        // ЛИЧНЫЙ ПОВАР - Восстанавливает голод ДО МАКСИМУМА каждый день
        if (newState.hasPersonalChef) {
          newState.hunger = 100;
          logs.push(`День ${newState.day}: 👨‍🍳 Повар приготовил полный обед (голод на максимуме 100)`);
        }
        
        // Случайные рыночные события (20% шанс в день)
        if (newState.company && Math.random() < 0.2) {
          const marketEvents = [
            { name: '📈 Бум!', effect: 1.15, log: 'Рынок в восходящем тренде +15%' },
            { name: '📉 Спад', effect: 0.85, log: 'Спад рынка -15%' },
            { name: '💸 Инфляция', effect: 0.95, log: 'Инфляция снизила стоимость -5%' },
          ];
          const event = marketEvents[Math.floor(Math.random() * marketEvents.length)];
          const oldCapital = newState.company.capital;
          newState.company = {
            ...newState.company,
            capital: Math.round(oldCapital * event.effect),
          };
          const diff = newState.company.capital - oldCapital;
          logs.push(`День ${newState.day}: 🌍 ${event.name} - ${event.log}`);
        }
        
        // ГАРАНТИРОВАННОЕ СОБЫТИЕ: Встреча с Васьком (День 5+)
        if (newState.day >= 5 && !newState.vasyaEventTriggered) {
          const vasyaCompanion = newState.companions.find(c => c.id === 'vasya');
          
          if (!vasyaCompanion?.isRecruited) {
            logs.push(`День ${newState.day}: [VASYA_EVENT] День 5: проверка события...`);
            try {
              const meetVasyaEvent = randomEvents.find((e: any) => e.id === 'meet_vasya');
              if (meetVasyaEvent) {
                logs.push(`День ${newState.day}: [VASYA_EVENT] Событие найдено!`);
                const chosenOption = Math.random() < 0.5;
                const result = chosenOption ? meetVasyaEvent.optionA.execute(newState) : meetVasyaEvent.optionB.execute(newState);
                if (result.newState) Object.assign(newState, result.newState);
                if (result.log) {
                  logs.push(`День ${newState.day}: 👤 ВСТРЕЧА С ВАСЬКОМ - ${result.log}`);
                }
              }
              newState.vasyaEventTriggered = true;
            } catch(e) {
              logs.push(`День ${newState.day}: [VASYA_EVENT] Ошибка: ${String(e)}`);
            }
          }
        }

        // ГАРАНТИРОВАННОЕ СОБЫТИЕ: Встреча с Колегой (День 10+)
        if (newState.day >= 10 && !newState.colleagueEventTriggered) {
          if (!newState.metColleague) {
            logs.push(`День ${newState.day}: [COLLEAGUE_EVENT] День 10: проверка события...`);
            try {
              const colleagueEvent = randomEvents.find((e: any) => e.id === 'it_investment');
              if (colleagueEvent) {
                logs.push(`День ${newState.day}: [COLLEAGUE_EVENT] Событие найдено!`);
                const chosenOption = Math.random() < 0.5;
                const result = chosenOption ? colleagueEvent.optionA.execute(newState) : colleagueEvent.optionB.execute(newState);
                if (result.newState) {
                  Object.assign(newState, result.newState);
                  newState.metColleague = true;
                  if (!newState.hasDarkBusiness) {
                    newState.hasDarkBusiness = true;
                    newState.darkBusinessType = 'drugs';
                    logs.push(`День ${newState.day}: 🌑 ТЕНЕВОЙ БИЗНЕС РАЗБЛОКИРОВАН!`);
                  }
                }
                if (result.log) {
                  logs.push(`День ${newState.day}: 👔 ВСТРЕЧА С КОЛЕГОЙ - ${result.log}`);
                }
              }
              newState.colleagueEventTriggered = true;
            } catch(e) {
              logs.push(`День ${newState.day}: [COLLEAGUE_EVENT] Ошибка: ${String(e)}`);
            }
          }
        }
        
        // Автоматические случайные события (15% шанс в день)
        if (Math.random() < 0.15) {
          try {
            const { randomEvents } = require('@/lib/game-data');
            const randomEvent = randomEvents[Math.floor(Math.random() * randomEvents.length)];
            const result = Math.random() < 0.5 ? randomEvent.optionA.execute(newState) : randomEvent.optionB.execute(newState);
            if (result.newState) Object.assign(newState, result.newState);
            if (result.log) logs.push(`День ${newState.day}: 🎲 ${randomEvent.name} - ${result.log}`);
          } catch(e) {}
        }
        
        // СИСТЕМА АКТОВ
        if (newState.day <= 15 && newState.storyAct === 'act1') newState.storyAct = 'act1';
        else if (newState.day > 15 && newState.day <= 40 && newState.storyAct === 'act1') {
          newState.storyAct = 'act2';
          logs.push(`📖 АКТ 2: Восстановление начинается!`);
        }
        else if (newState.day > 40 && newState.day <= 70 && newState.storyAct !== 'act4') {
          newState.storyAct = 'act3';
          logs.push(`📖 АКТ 3: Восхождение! Ты меняешься!`);
        }
        else if (newState.day > 70) {
          newState.storyAct = 'act4';
          logs.push(`📖 АКТ 4: Финал! Какой будет твой выбор?`);
        }
        
        // ОТНОШЕНИЯ
        // Apartment bonus removed
        if (newState.company) newState.vasyaRelationship = Math.min(100, newState.vasyaRelationship + 3);
        
        // ВРАГИ - ДИНАМИЧЕСКАЯ СИСТЕМА
        if (newState.day % 15 === 0 && Math.random() < 0.4) {
          const enemyTypes: any[] = [
            { type: 'business_rival', name: 'Конкурент "Ильич"', threat: 30, wealth: 50000 },
            { type: 'gang_leader', name: 'Авторитет Миша', threat: 60, wealth: 100000 },
            { type: 'loan_shark', name: 'Ростовщик Семён', threat: 50, wealth: 80000 },
            { type: 'cop', name: 'Капитан Соколов', threat: 45, wealth: 0 },
          ];
          const newEnemy = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
          newState.enemies = [...(newState.enemies || []), { 
            id: `enemy_${newState.day}`,
            name: newEnemy.name,
            type: newEnemy.type as any,
            threat: newEnemy.threat,
            wealth: newEnemy.wealth,
            methods: ['sabotage', 'steal', 'intimidate'],
            allegiance: newState.criminalPoints > newState.legalPoints ? 'legal' : 'criminal',
            dayMet: newState.day,
            isActive: true
          }];
          logs.push(`⚠️ ВРАГ: Появился ${newEnemy.name}!`);
        }

        // ВРАГИ АТАКУЮТ - ФРАКЦИЯ МОЖЕТ ЗАЩИТИТЬ
        if ((newState.enemies || []).length > 0) {
          (newState.enemies || []).forEach((enemy: any) => {
            if (!enemy.isActive) return;
            
            // Проверка защиты фракции
            let isProtected = false;
            if (newState.currentAlly === 'bandits' && enemy.type !== 'gang_leader' && newState.banditsReputation > 40) {
              isProtected = true;
              logs.push(`🔴 ЗАЩИТА: Бандиты защитили тебя от ${enemy.name}!`);
            }
            if (newState.currentAlly === 'police' && enemy.type !== 'cop' && newState.policeReputation > 40) {
              isProtected = true;
              logs.push(`🔴 ЗАЩИТА: Копы защитили тебя от ${enemy.name}!`);
            }
            
            if (!isProtected && Math.random() < enemy.threat / 100) {
              const loss = Math.floor(Math.random() * 1000) + 500;
              newState.money = Math.max(0, newState.money - loss);
              newState.totalWealthLost = (newState.totalWealthLost || 0) + loss;
              logs.push(`🔴 АТАКА: ${enemy.name} украл $${loss}!`);
            }
          });
        }

        // СОБЫТИЯ ФРАКЦИЙ
        if (newState.day % 20 === 0 && newState.currentAlly !== 'none') {
          if (newState.currentAlly === 'bandits' && Math.random() < 0.6) {
            const reward = Math.floor(Math.random() * 2000) + 1000;
            newState.money += reward;
            newState.banditsReputation = Math.min(100, newState.banditsReputation + 15);
            newState.factionMissions = (newState.factionMissions || 0) + 1;
            logs.push(`🔴 МИСИЯ: Бандиты дали тебе работу! +$${reward}, репутация +15`);
          }
          if (newState.currentAlly === 'police' && Math.random() < 0.6) {
            const reward = Math.floor(Math.random() * 1500) + 800;
            newState.money += reward;
            newState.policeReputation = Math.min(100, newState.policeReputation + 15);
            newState.factionMissions = (newState.factionMissions || 0) + 1;
            logs.push(`🟢 МИСИЯ: Копы наняли тебя! +$${reward}, репутация +15`);
          }
        }

        // ПАСХАЛКИ - случайные события
        if (newState.day % 25 === 0 && Math.random() < 0.3) {
          const eggs = ['Нашел клад $5000!', 'Выиграл в лотерею $2000!', 'Встретил звезду!', 'Получил наследство!'];
          const egg = eggs[Math.floor(Math.random() * eggs.length)];
          if (!newState.easterEggs.includes(egg)) {
            newState.easterEggs = [...(newState.easterEggs || []), egg];
            newState.eastereggCounter = (newState.eastereggCounter || 0) + 1;
            if (egg.includes('$')) {
              const amount = parseInt(egg.match(/\$(\d+)/)?.[1] || '0');
              newState.money += amount;
            }
            logs.push(`🎉 ПАСХАЛКА: ${egg}`);
          }
        }

        // КИНЕМАТИЧЕСКИЕ СОБЫТИЯ - триггеры для эпических моментов
        if (newState.money >= 100000 && !newState.cinematicEvents.includes('100k_milestone')) {
          newState.cinematicEvents = [...(newState.cinematicEvents || []), '100k_milestone'];
          logs.push(`\n🎬 === КИНЕМАТИКА === 🎬\n💰 ТЫ СОБРАЛ $100,000!\n🎭 Жизнь меняется... Тебя уже узнают в городе!\n`);
        }
        if (newState.money >= 1000000 && !newState.cinematicEvents.includes('1m_milestone')) {
          newState.cinematicEvents = [...(newState.cinematicEvents || []), '1m_milestone'];
          logs.push(`\n🎬 === КИНЕМАТИКА === 🎬\n💎 МИЛЛИОН ДОЛЛАРОВ!\n👑 Ты ЛЕГЕНДА улиц! Все тебя боятся и уважают!\n`);
        }
        if ((newState.enemies || []).length > 0 && (newState.enemies || []).some(e => !e.isActive) && !newState.cinematicEvents.includes('enemy_defeated')) {
          newState.cinematicEvents = [...(newState.cinematicEvents || []), 'enemy_defeated'];
          logs.push(`\n🎬 === КИНЕМАТИКА === 🎬\n⚔️ ВРАГ БЫЛ ПОБЕЖДЕН!\n🏆 Твоя фракция помогла тебе победить опасного противника!\n`);
        }

        // ДОСТИЖЕНИЯ
        const achievesToUnlock = [];
        if (newState.money >= 100 && !newState.achievements[0]?.unlocked) achievesToUnlock.push(0);
        if (newState.money >= 1000000 && !newState.achievements[1]?.unlocked) achievesToUnlock.push(1);
        if (newState.cinematicEvents.includes('enemy_defeated') && !newState.achievements[2]?.unlocked) achievesToUnlock.push(2);
        if ((newState.banditsReputation > 90 || newState.policeReputation > 90) && !newState.achievements[3]?.unlocked) achievesToUnlock.push(3);
        if (newState.dexterity.level >= 5 && newState.charisma.level >= 5 && newState.intelligence.level >= 5 && !newState.achievements[4]?.unlocked) achievesToUnlock.push(4);
        if (newState.companions.find(c => c.id === 'vasya')?.isRecruited && newState.companions.find(c => c.id === 'colleague')?.isRecruited && !newState.achievements[5]?.unlocked) achievesToUnlock.push(5);
        if (newState.endingReached === 'legend' && !newState.achievements[6]?.unlocked) achievesToUnlock.push(6);
        if (newState.endingReached === 'hermit' && !newState.achievements[7]?.unlocked) achievesToUnlock.push(7);

        achievesToUnlock.forEach(idx => {
          newState.achievements[idx] = { ...newState.achievements[idx], unlocked: true, unlockedDay: newState.day };
          logs.push(`🏆 ДОСТИЖЕНИЕ РАЗБЛОКИРОВАНО: ${newState.achievements[idx].name}`);
        });

        // КОНЦОВКИ - включая СКРЫТЫЕ
        if (newState.day >= 90) {
          // СКРЫТЫЕ КОНЦОВКИ
          if (newState.dexterity.level >= 10 && newState.charisma.level >= 10 && newState.intelligence.level >= 10 && newState.money >= 500000) {
            newState.endingReached = 'legend';
            logs.push(`👑 КОНЕЦ: ТЫ - ЛЕГЕНДА! Мастер всех навыков и богач!`);
          } else if (newState.health >= 95 && newState.hygiene >= 90 && newState.motivation >= 80 && !newState.hasJob && !newState.hasRentedApartment && !newState.hasApartment && newState.money < 500) {
            newState.endingReached = 'hermit';
            logs.push(`🧘 КОНЕЦ: Отшельник. Ты нашел мир в простоте.`);
          } else if (newState.dexterity.level >= 8 && newState.charisma.level >= 8 && newState.intelligence.level >= 8 && newState.vasyaRelationship >= 80) {
            newState.endingReached = 'sage';
            logs.push(`🧠 КОНЕЦ: Мудрец. Ты стал советником многих!`);
          } else if (newState.day >= 200 && newState.money < 100 && newState.hostelDays >= 50) {
            newState.endingReached = 'forgotten';
            logs.push(`👻 КОНЕЦ: Забытый. Никто больше не помнит о тебе...`);
          } else if (newState.money >= 1000000 || (newState.company && newState.company.capital >= 5000000)) {
            newState.endingReached = 'rich';
            logs.push(`🎉 КОНЕЦ: Ты очень богат!`);
          } else if (newState.hasJob && newState.hasApartment && newState.intelligence.level >= 5) {
            newState.endingReached = 'legitimate';
            logs.push(`🎉 КОНЕЦ: Ты стал уважаемым человеком!`);
          } else if (newState.activeScheme || newState.hasDarkBusiness) {
            newState.endingReached = 'criminal';
            logs.push(`🎉 КОНЕЦ: Ты криминальный босс!`);
          } else if (newState.money < 100) {
            newState.endingReached = 'homeless';
            logs.push(`🎉 КОНЕЦ: Ты остался бомжом...`);
          } else {
            newState.endingReached = 'balanced';
            logs.push(`🎉 КОНЕЦ: Сбалансированная жизнь`);
          }
        }
        
        // ИТ ПРОЕКТЫ - АВТОМАТИЧЕСКОЕ РАЗВИТИЕ КАЖДЫЙ ДЕНЬ
        if (newState.itProject && newState.itProject.isActive && !newState.itProject.inMiniGame && !newState.itProject.isFrozen) {
          // +1 день разработки
          newState.itProject.daysInDevelopment += 1;
          
          // Автоматическое исправление 3 ошибок в день
          const autoFixedBugs = 3;
          const investmentBonus = Math.round((newState.itProject.investedAmount || 0) / 1000);
          const totalFixed = autoFixedBugs + investmentBonus;
          newState.itProject.bugs = Math.max(0, newState.itProject.bugs - totalFixed);
          
          // Сбросить флаг investmentOfferDismissed чтобы можно было показать новое предложение
          if (newState.itProject.investmentOfferDismissed) {
            newState.itProject.investmentOfferDismissed = false;
          }
          
          logs.push(`День ${newState.day}: 💻 ИТ Проект: +1 день разработки, -${totalFixed} ошибок (осталось: ${newState.itProject.bugs})`);
        }
        
        // Обновление статов персонажа
        newState.day += 1;
        newState.actionsUsedToday = 0;
        newState.dailySalary = 0;
        newState.health = clamp(newState.health - 5, 0, 100);
        newState.hygiene = clamp(newState.hygiene - 3, 0, 100);
        newState.motivation = clamp(newState.motivation - 2, 0, 100);
        newState.hunger = clamp(newState.hunger + 5, 0, 100);
        
        return { gameState: newState, log: logs };
      }),
      reset: () => set(() => ({ gameState: getInitialState(), log: ['День 1: Начало игры!'] })),
    }),
    { name: 'bomzh-simulator' }
  )
);
