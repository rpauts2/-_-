
"use client"

import React, { createContext, useReducer, useContext, ReactNode, useCallback, useState, useEffect } from 'react';
import type { GameState, LogEntry, GameAction, RandomEvent, Advice, Skill, Job, Weather, PlayerOrigin, ConflictEvent, ConflictChoice, ActiveConflict, AddictionType, StoredItem, FactionId, DarkBusinessType, ITProject, Companion, VasyaGift, Scheme, SchemeId, ActiveScheme, Company, BusinessSectorId, CompanyMetrics, PlayerPortfolio, AIStoryEvent } from '@/lib/types';
import { actions, randomEvents, goals, jobs, conflictEvents, schemes, businessSectors, marketEvents } from '@/lib/game-data';
import { adviseOnRandomEvent } from '@/ai/flows/advise-on-random-event';
import { generateStoryEvent, StoryEventInputSchema } from '@/ai/flows/story-event-flow';
import { useToast } from '@/hooks/use-toast';

const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);

const getXpToNextLevel = (level: number) => 100 * Math.pow(level, 1.5);

const getInitialSkill = (level = 1): Skill => {
    let xp = 0;
    let xpToNext = getXpToNextLevel(level);

    if (level > 1) {
        for(let i = 1; i < level; i++) {
            xp += getXpToNextLevel(i);
        }
    }

    return {
        level: level,
        xp: xp,
        xpToNextLevel: xpToNext,
    };
};

const getInitialState = (): GameState => ({
  day: 1,
  actionsLeft: 5,
  health: 100,
  hunger: 50,
  hygiene: 20,
  money: 25,
  motivation: 40,
  inventory: [],
  isGameOver: false,
  gameoverMessage: '',
  
  dexterity: getInitialSkill(),
  charisma: getInitialSkill(),
  intelligence: getInitialSkill(),

  weather: 'Солнечно',

  policeAttention: 0,
  permanentPoliceAttention: 0,

  newspaperDays: 0,
  hostelDays: 0,
  hasJob: false,
  hasPhone: false,
  hasPassport: false,
  hasKnife: false,
  hasGun: false,
  hasAK47: false,
  hasCar: false,
  hasHelicopter: false,
  hasRentedApartment: false,
  hasApartment: false,
  hasRentedOffice: false,
  hasOffice: false,
  hasDiploma: false,
  hasPersonalChef: false,
  hasGymMembership: false,
  hasFullInsurance: false,
  
  addictionLevel: 0,
  addictionType: 'none',
  addictionCounter: 0,
  lastAddictionUseDay: 0,

  injury: 'none',
  injuryDaysLeft: 0,

  storage: {
    money: 0,
    items: [],
  },

  jobApplication: {
    jobId: '',
    dayApplied: 0,
  },
  interviewCooldownUntil: 0,

  name: 'Игрок',
  origin: 'worker',

  activeConflict: null,

  factionRelations: {
    bandits: 0,
    police: 0,
  },
  
  companions: [
      { id: 'vasya', name: 'Бомж Васек', isRecruited: false, fedCount: 0, questActive: false, questCompleted: false, permanentBonus: false },
      { id: 'colleague', name: 'Коллега', isRecruited: false, loyalty: 0, isPartner: false, lastMetDay: -7 }
  ],

  metColleague: false,
  
  hasDarkBusiness: false,
  darkBusinessType: 'none',
  isDarkBusinessPaused: false,
  darkBusinessInventory: 0,
  darkBusinessCouriers: 0,
  
  itProject: {
    isActive: false,
    isFrozen: false,
    type: 'none',
    daysInDevelopment: 0,
    investedAmount: 0,
    bugs: 0,
  },
  
  company: null,
  competitors: [],
  portfolio: {},

  activeScheme: null,

  drugPrice: 120,
  weaponPrice: 180,
  taxRisk: 0,

  daysWorkedOffice: 0,

  inJail: false,
  daysInJail: 0,

  loanSharkDebt: 0,
  daysSinceLoanSharkPayment: 0,
  bankLoanDebt: 0,
  
  activeGift: null,
  temporaryIncomeBoost: {
      multiplier: 1,
      endDay: 0,
  },
  
  daysWithoutFood: 0,
  deathByStarvationIn: 0,
  
  lastStoryEventDay: 0,
});

const SAVE_GAME_KEY = 'streetToSuccessSaveGame';

type GameContextType = {
  state: GameState;
  logs: LogEntry[];
  performAction: (action: GameAction) => void;
  nextDay: () => void;
  resetGame: (origin: PlayerOrigin, name: string) => void;
  currentEvent: RandomEvent | AIStoryEvent | null;
  handleEventChoice: (choice: 'A' | 'B') => void;
  getAIAdvice: () => Promise<void>;
  advice: Advice;
  isProcessing: boolean;
  clearAdvice: () => void;
  attemptInterview: (job: Job) => void;
  showGame: boolean;
  setShowGame: (show: boolean) => void;
  hasSave: boolean;
  continueGame: () => void;
  quitGame: () => void;
  saveGame: () => void;
  nukeSave: () => void;
  lastSaveInfo: { day: number, money: number } | null;
  handleConflictChoice: (choice: ConflictChoice) => void;
  closeConflict: () => void;
  transferMoneyToStorage: (amount: number) => void;
  transferMoneyFromStorage: (amount: number) => void;
  moveItemToStorage: (itemId: string) => void;
  moveItemFromStorage: (itemId: string) => void;
  admin_addMoney: (amount: number) => void;
  admin_setReputation: (faction: FactionId, value: number) => void;
  admin_setStat: (stat: 'health' | 'hunger' | 'hygiene' | 'motivation', value: number) => void;
  admin_setSkillLevel: (skill: 'dexterity' | 'charisma' | 'intelligence', level: number) => void;
  chooseDarkBusinessType: (type: DarkBusinessType) => void;
  buyBusinessInventory: () => void;
  hireCourier: () => void;
  workAsCourier: () => void;
  launderMoney: () => void;
  toggleBusinessPause: () => void;
  skipJailTime: () => void;
  startITProject: (type: 'app' | 'website') => void;
  sellITProject: () => void;
  spendActionPoint: () => void;
  fixBugs: (score: number) => void;
  admin_triggerLoanSharkEvent: () => void;
  admin_triggerITDebtEvent: () => void;
  activeGift: VasyaGift | null;
  closeGiftModal: () => void;
  startScheme: (schemeId: SchemeId) => void;
  advanceSchemeNode: (nodeId: string, success: boolean, data?: any) => void;
  cancelScheme: () => void;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

type ActionType =
  | { type: 'SET_STATE'; payload: Partial<GameState> }
  | { type: 'ADD_LOG'; payload: LogEntry }
  | { type: 'RESET'; payload: GameState }
  | { type: 'RESET_LOGS'; payload?: LogEntry[] };

const gameReducer = (state: GameState, action: ActionType): GameState => {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload };
    case 'RESET':
      return action.payload;
    default:
      return state;
  }
};

const logReducer = (state: LogEntry[], action: ActionType): LogEntry[] => {
    switch (action.type) {
        case 'ADD_LOG':
            return [action.payload, ...state];
        case 'RESET_LOGS':
            return action.payload || [];
        default:
            return state;
    }
}

const getNextWeather = (currentWeather: Weather): Weather => {
    const rand = Math.random();
    switch (currentWeather) {
        case 'Солнечно':
            if (rand < 0.7) return 'Солнечно'; // 70% chance to stay sunny
            if (rand < 0.9) return 'Дождь';   // 20% chance for rain
            return 'Мороз';                  // 10% chance for frost
        case 'Дождь':
            if (rand < 0.6) return 'Дождь';   // 60% chance to stay rainy
            if (rand < 0.9) return 'Солнечно';// 30% chance for sun
            return 'Мороз';                  // 10% chance for frost
        case 'Мороз':
            if (rand < 0.5) return 'Мороз';   // 50% chance to stay frosty
            if (rand < 0.8) return 'Солнечно';// 30% chance for sun
            return 'Дождь';                  // 20% chance for rain
    }
};

const addXpToState = (state: GameState, skill: 'dexterity' | 'charisma' | 'intelligence', amount: number): { skillState: Skill, log?: string } => {
    const skillNameMap = { dexterity: "Ловкость", charisma: "Харизма", intelligence: "Интеллект" };
    const currentSkill = state[skill];
    let newXp = currentSkill.xp + amount;
    let newLevel = currentSkill.level;
    let xpToNext = currentSkill.xpToNextLevel;
    let leveledUp = false;

    while (newXp >= xpToNext) {
        leveledUp = true;
        newLevel++;
        newXp -= xpToNext;
        xpToNext = getXpToNextLevel(newLevel);
    }

    const logMessage = leveledUp ? `✨ Уровень повышен! Ваша ${skillNameMap[skill]} теперь ${newLevel}!` : undefined;
    
    return {
        skillState: {
            level: newLevel,
            xp: newXp,
            xpToNextLevel: xpToNext
        },
        log: logMessage
    };
};

const vasyaGifts: { chance: number, gift: VasyaGift }[] = [
    {
        chance: 0.01,
        gift: {
            title: "Счастливый лотерейный билет",
            description: "Васек протягивает вам потрепанный билет. 'Этот точно выигрышный, нутром чую!' - говорит он. Вы получили $10,000!",
            apply: (state) => ({ money: state.money + 10000 })
        }
    },
    {
        chance: 0.05,
        gift: {
            title: "Счастливая монета",
            description: "Васек дарит вам блестящую монету. 'На удачу!' - говорит он. Ваш доход от всех источников увеличен на 200% на следующие 2 дня!",
            apply: (state) => ({ temporaryIncomeBoost: { multiplier: 3, endDay: state.day + 2 } })
        }
    },
    {
        chance: 0.15,
        gift: {
            title: "Странный артефакт",
            description: "Васек дает вам кусок ржавого металла. 'Нашел на заброшке. Тебе нужнее.' Вы продали его за $300.",
            apply: (state) => ({ money: state.money + 300 })
        }
    },
    {
        chance: 0.40,
        gift: {
            title: "Инструменты",
            description: "'Вот, держи.' - говорит Васек и протягивает вам набор инструментов. Ваша Ловкость получила 50 очков опыта!",
            apply: (state) => {
                const { skillState } = addXpToState(state, 'dexterity', 50);
                return { dexterity: skillState };
            }
        }
    },
    {
        chance: 1.00,
        gift: {
            title: "Дырявый носок",
            description: "'Это тебе за доброту!' - с гордостью говорит Васек, протягивая вам... старый дырявый носок. 'Он счастливый!'",
            apply: (state) => ({ motivation: clamp(state.motivation - 5, 0, 100) })
        }
    }
];

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(gameReducer, getInitialState());
  const [logs, logDispatch] = useReducer(logReducer, []);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<RandomEvent | AIStoryEvent | null>(null);
  const [advice, setAdvice] = useState<Advice>(null);
  const [showGame, setShowGame] = useState(false);
  const [hasSave, setHasSave] = useState(false);
  const [lastSaveInfo, setLastSaveInfo] = useState<{ day: number, money: number } | null>(null);
  const { toast } = useToast();

  const addLog = useCallback((day: number, message: string, type: LogEntry['type'] = 'system') => {
    logDispatch({ type: 'ADD_LOG', payload: { id: new Date().toISOString() + Math.random(), day, message, type } });
  }, []);

  const nukeSave = useCallback(() => {
    try {
      localStorage.removeItem(SAVE_GAME_KEY);
      setHasSave(false);
      setLastSaveInfo(null);
    } catch (error) {
      console.error("Failed to delete save game:", error);
    }
  }, []);

  const checkEndConditions = useCallback((newState: GameState): boolean => {
    if (newState.isGameOver) { 
        dispatch({ type: 'SET_STATE', payload: newState });
        nukeSave();
        return true;
    }
    if (newState.health <= 0) {
      dispatch({ type: 'SET_STATE', payload: { ...newState, isGameOver: true, gameoverMessage: 'Ваше здоровье упало до нуля. Игра окончена.' } });
      nukeSave();
      return true;
    }
    if (newState.motivation <= 0) {
        dispatch({ type: 'SET_STATE', payload: { ...newState, isGameOver: true, gameoverMessage: 'Вы потеряли всякую волю к жизни. Игра окончена.' } });
        nukeSave();
        return true;
    }
     if (newState.company && newState.money < -100000 && newState.company.capital < 0) {
        dispatch({ type: 'SET_STATE', payload: { ...newState, isGameOver: true, gameoverMessage: 'Ваш бизнес обанкротился, и вы потеряли все. Игра окончена.' } });
        nukeSave();
        return true;
    }
    if (newState.activeScheme?.schemeId === 'ponzi' && (newState.activeScheme.ponzi_panicMeter || 0) >= 100) {
        dispatch({ type: 'SET_STATE', payload: { ...newState, activeScheme: null, inJail: true, daysInJail: 15, isGameOver: false, gameoverMessage: '' } });
        addLog(newState.day, "Ваша финансовая пирамида рухнула! Инвесторы в панике, вас арестовали. 15 дней тюрьмы.", "event");
        return false; // Not a game over, but a major event.
    }
    return false;
  }, [nukeSave, addLog]);

  const saveGame = useCallback((isManualSave = false, currentState?: GameState, currentLogs?: LogEntry[]) => {
    const isAutoSaveEnabled = localStorage.getItem('gameAutoSave') !== 'false';
    if (!isAutoSaveEnabled && !isManualSave) return;
    
    const stateToSave = currentState || state;
    const logsToSave = currentLogs || logs;

    try {
        const gameStateToSave = { ...stateToSave, activeConflict: null };
        const data = { state: gameStateToSave, logs: logsToSave };
        localStorage.setItem(SAVE_GAME_KEY, JSON.stringify(data));
        setHasSave(true);
        setLastSaveInfo({ day: stateToSave.day, money: stateToSave.money });
        if (isManualSave) {
          toast({ title: "Игра сохранена", description: "Ваш прогресс был успешно сохранен." });
        }
      } catch (error) {
        console.error("Failed to save game:", error);
        if (isManualSave) toast({ title: 'Ошибка сохранения', description: 'Не удалось сохранить игру.', variant: 'destructive' });
      }
  }, [state, logs, toast]);

  const applyStateChanges = useCallback((changes: Partial<GameState>) => {
    dispatch({ type: 'SET_STATE', payload: changes });
  }, []);

  const performAction = useCallback((action: GameAction) => {
    if (isProcessing) return;

    const actionDefinition = actions.find(a => a.id === action.id);
    if (!actionDefinition) return;

    if (action.id === 'trade_shares') {
        const { companyId, tradeType, amount } = action.payload;

        let allCompanies = [state.company, ...state.competitors].filter(c => c && c.isIPO) as Company[];
        const companyIndex = allCompanies.findIndex(c => c.id === companyId);
        const targetCompany = companyIndex > -1 ? allCompanies[companyIndex] : null;
        
        if (!targetCompany) {
            toast({
                title: "Сделка невозможна",
                description: "Компания не найдена, обанкротилась или не торгуется на бирже.",
                variant: "destructive"
            });
            return;
        }

        const tradeCost = targetCompany.shares.price * amount;
        let tempState = {...state};
        let logMessage = '';

        if (tradeType === 'buy') {
            if (tempState.money < tradeCost) {
                toast({ title: "Недостаточно средств", description: "У вас не хватает денег для покупки этого пакета акций.", variant: "destructive"});
                return;
            }
            const sharesOnMarket = targetCompany.shares.onMarket;
            const actualAmountToBuy = Math.min(amount, sharesOnMarket);
            if (actualAmountToBuy <= 0) {
                 toast({ title: "Нет акций в продаже", description: "У этой компании нет доступных для покупки акций.", variant: "destructive"});
                 return;
            }
            const actualCost = targetCompany.shares.price * actualAmountToBuy;

            tempState.money -= actualCost;
            
            const newPortfolio = { ...tempState.portfolio };
            const currentHolding = newPortfolio[companyId] || { shares: 0 };
            newPortfolio[companyId] = { shares: currentHolding.shares + actualAmountToBuy };
            tempState.portfolio = newPortfolio;
            
            const updatedCompany = {
                ...targetCompany,
                shares: {
                    ...targetCompany.shares,
                    onMarket: targetCompany.shares.onMarket - actualAmountToBuy,
                }
            };

            if (updatedCompany.isPlayer) {
                tempState.company = updatedCompany;
            } else {
                tempState.competitors = tempState.competitors.map(c => c.id === companyId ? updatedCompany : c);
            }

            logMessage = `Вы купили ${actualAmountToBuy} акций компании "${targetCompany.name}" за $${actualCost.toLocaleString('en-US')}.`;

        } else { // sell
            const playerShares = tempState.portfolio?.[companyId]?.shares || 0;
            const actualAmountToSell = Math.min(amount, playerShares);
             if (actualAmountToSell <= 0) {
                 toast({ title: "Недостаточно акций", description: "У вас нет столько акций для продажи.", variant: "destructive"});
                 return;
            }
            const actualGain = targetCompany.shares.price * actualAmountToSell;
            
            tempState.money += actualGain;

            const newPortfolio = { ...tempState.portfolio };
            newPortfolio[companyId].shares -= actualAmountToSell;
            if (newPortfolio[companyId].shares === 0) {
                delete newPortfolio[companyId];
            }
            tempState.portfolio = newPortfolio;
            
            const updatedCompany = {
                ...targetCompany,
                shares: {
                    ...targetCompany.shares,
                    onMarket: targetCompany.shares.onMarket + actualAmountToSell,
                }
            };

             if (updatedCompany.isPlayer) {
                tempState.company = updatedCompany;
            } else {
                tempState.competitors = tempState.competitors.map(c => c.id === companyId ? updatedCompany : c);
            }
            
            logMessage = `Вы продали ${actualAmountToSell} акций компании "${targetCompany.name}" за $${actualGain.toLocaleString('en-US')}.`;
        }
        
        applyStateChanges(tempState);
        addLog(tempState.day, logMessage, 'action');
        checkEndConditions(tempState);
        return;
    }

    if(action.category === 'business') {
        if(!state.company) {
            if(action.id !== 'start_business') return;
        } else if (['set_markup', 'improve_service', 'improve_interior', 'improve_assortment', 'buy_premise', 'hire_staff', 'acquire_company'].includes(action.id)) {
             if(action.id !== 'set_markup' && action.id !== 'acquire_company' && state.company.capital < action.cost) {
                toast({ title: "Недостаточно капитала", description: `Вашей компании не хватает средств для этого действия.`, variant: "destructive" });
                return;
            }
        }
    } 

    setIsProcessing(true);

    let tempState = {...state};
    let logsToAdd: { message: string, type: LogEntry['type'] }[] = [];
    
    if (action.id === 'buy_food_for_vasya') {
        const vasya = tempState.companions.find(c => c.id === 'vasya');
        if (vasya) {
            const rand = Math.random();
            let selectedGift: VasyaGift | null = null;
            for (const item of vasyaGifts) {
                if (rand < item.chance) {
                    selectedGift = item.gift;
                    break;
                }
            }

            if (selectedGift) {
                tempState.activeGift = selectedGift;
                let giftState = selectedGift.apply(tempState);
                tempState = { ...tempState, ...giftState };
            }
            
            const newFedCount = (vasya.fedCount || 0) + 1;
            let vasyaLog = '';
            if(newFedCount === 3 && !vasya.questActive && !vasya.questCompleted) {
                vasyaLog = 'Васек выглядит серьезным. "Слушай, ты мне столько раз помогал... Может, и ты мне поможешь? Есть у меня одно дело..." Квест Васька доступен в Заброшенном Здании.';
                toast({ title: "Новый квест!", description: "Бомж Васек просит вас о помощи." });
            }
            const newCompanions = tempState.companions.map(c => c.id === 'vasya' ? {...c, fedCount: newFedCount } : c);
            if(vasyaLog) logsToAdd.push({ message: vasyaLog, type: 'event' });
            tempState.companions = newCompanions;
        }
    } else if (action.id === 'discuss_deal_with_colleague') {
        const serverHeistConflict = conflictEvents.find(e => e.id === 'server_heist');
        if (serverHeistConflict) {
            tempState.activeConflict = { event: serverHeistConflict, stage: 'intro' };
            logsToAdd.push({ message: 'Вы начинаете обсуждать с коллегой детали рискованной операции...', type: 'event' });
            setIsProcessing(false);
            applyStateChanges(tempState);
            logsToAdd.forEach(l => addLog(tempState.day, l.message, l.type));
            return;
        }
    } else if (action.id === 'explore_ruins') {
        const vasya = tempState.companions.find(c => c.id === 'vasya');
        if (vasya?.questActive && !vasya.questCompleted && Math.random() < 0.5) { // 50% chance to find quest item
            const newCompanions = tempState.companions.map(c => c.id === 'vasya' ? { ...c, questActive: false, questCompleted: true, permanentBonus: true } : c);
            tempState.companions = newCompanions;
            logsToAdd.push({ message: 'Среди хлама вы находите старые, но дорогие часы. Это то, что искал Васек! Вы возвращаете ему находку. Он благодарит вас и обещает, что теперь удача будет на вашей стороне.', type: 'event' });
            toast({ title: "Квест выполнен!", description: "Вы получили постоянный бонус 'Чуйка Васька'!" });
        }
    }

    if (action.id === 'invite_colleague_bar') {
        const newCompanions = tempState.companions.map(c => {
            if (c.id === 'colleague') {
                const newLoyalty = (c.loyalty || 0) + 15;
                if (newLoyalty >= 100 && !c.isPartner) {
                    logsToAdd.push({ message: '🤝 Ваш Коллега стал вашим Бизнес-партнером! Он будет помогать вам с IT-проектами.', type: 'event' });
                    return { ...c, loyalty: 100, isPartner: true, lastMetDay: tempState.day };
                }
                return { ...c, loyalty: newLoyalty, lastMetDay: tempState.day };
            }
            return c;
        });
        tempState.companions = newCompanions;
    }
    
    const { newState, log } = actionDefinition.execute(tempState, action);
    tempState = {...tempState, ...newState};
    
    if (['buy_food', 'buy_groceries'].includes(action.id)) {
        tempState.daysWithoutFood = 0;
        tempState.deathByStarvationIn = 0;
    }

    if (action.category === 'resource' && (newState.money || 0) > (state.money || 0)) {
        let xpResult;
        let bonus = tempState.companions.find(c => c.id === 'vasya')?.permanentBonus ? 1.1 : 1.0;
        
        if(action.id === 'collect_bottles' || action.id === 'mugging' || action.id === 'pickpocketing' || action.id === 'explore_ruins') {
             xpResult = addXpToState(tempState, 'dexterity', 15 * bonus);
        } else if (action.id === 'begging' || action.id === 'street_performance') {
             xpResult = addXpToState(tempState, 'charisma', 15 * bonus);
        } else if (action.id === 'freelance_gig') {
             xpResult = addXpToState(tempState, 'intelligence', 25 * bonus);
        }

        if (xpResult) {
            tempState.dexterity = xpResult.skillState;
            if (xpResult.log) logsToAdd.push({ message: xpResult.log, type: 'system' });
        }
    } else if (action.id === 'buy_newspaper' || action.id === 'read_library_book' || action.id === 'read_book' || action.id === 'study_programming' || action.id === 'buy_diploma') {
        let xpAmount = 10;
        if(action.id === 'read_book') xpAmount = 20;
        if(action.id === 'study_programming') xpAmount = 30;
        if(action.id === 'buy_diploma') xpAmount = 500;
        
        const { skillState, log: xpLog } = addXpToState(tempState, 'intelligence', xpAmount);
        tempState.intelligence = skillState;
        if (xpLog) logsToAdd.push({ message: xpLog, type: 'system' });
    } else if (action.id === 'leisure_gym') {
        const { skillState, log: xpLog } = addXpToState(tempState, 'dexterity', 30);
        tempState.dexterity = skillState;
        if (xpLog) logsToAdd.push({ message: xpLog, type: 'system' });
    } else if (action.id === 'invite_colleague_bar' || action.id === 'leisure_bar' || action.id === 'leisure_club' || action.id === 'leisure_restaurant') {
         let xpAmount = 10;
         if(action.id === 'leisure_club') xpAmount = 25;
         if(action.id === 'leisure_restaurant') xpAmount = 20;
         const { skillState, log: xpLog } = addXpToState(tempState, 'charisma', xpAmount);
         tempState.charisma = skillState;
         if (xpLog) logsToAdd.push({ message: xpLog, type: 'system' });
    } else if(action.id === 'leisure_restaurant') {
         const { skillState, log: xpLog } = addXpToState(tempState, 'intelligence', 10);
         tempState.intelligence = skillState;
         if (xpLog) logsToAdd.push({ message: xpLog, type: 'system' });
    }

    if (action.id === 'buy_cigarettes' || action.id === 'buy_alcohol') {
      const newCounter = tempState.addictionCounter + 1;
      tempState.addictionCounter = newCounter;
      tempState.lastAddictionUseDay = tempState.day;
      
      if (tempState.addictionType === 'none' && newCounter >= 3) {
        if (Math.random() < 0.5) {
          const newAddiction: AddictionType = action.id === 'buy_cigarettes' ? 'cigarettes' : 'alcohol';
          tempState.addictionType = newAddiction;
          logsToAdd.push({ message: `Вы чувствуете, что не можете без этого. У вас появилась зависимость.`, type: 'event' });
        }
      }
    }

    if (action.id === 'begging' || action.id === 'wash_fountain') {
        tempState.policeAttention = clamp(tempState.policeAttention + 1, 0, 10);
    }
    
    if(log) logsToAdd.push({ message: log, type: 'action' });

    if(!state.company) {
        tempState.actionsLeft = state.actionsLeft - 1;
    }

    applyStateChanges(tempState);
    logsToAdd.forEach(l => addLog(tempState.day, l.message, l.type));

    setTimeout(() => {
        checkEndConditions(tempState);
        setIsProcessing(false);
    }, 300);
  }, [state, addLog, isProcessing, checkEndConditions, applyStateChanges, toast]);

  const nextDay = useCallback(async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    let tempState = { ...state };
    let logsToAdd: { day: number; message: string; type: LogEntry['type'] }[] = [];
    
    const isBusinessMode = !!tempState.company;
    const canAutoSurvive = tempState.hasPersonalChef && tempState.hasGymMembership && tempState.hasFullInsurance;
    const daysToSimulate = isBusinessMode && canAutoSurvive ? 15 : 1;

    for (let i = 0; i < daysToSimulate; i++) {
        const currentSimDay = tempState.day + i;

        // --- DAILY UPDATES ---
        if (tempState.itProject.isActive && !tempState.itProject.isFrozen) {
            const colleague = tempState.companions.find(c => c.id === 'colleague');
            const isPartner = colleague?.isPartner ?? false;
            const devMultiplier = isPartner ? 2 : 1;
            tempState.itProject.daysInDevelopment += 1 * devMultiplier;
            if (Math.random() < 0.2) { 
                tempState.itProject.bugs += 1 * devMultiplier;
            }
        }
        
        // --- WEEKLY UPDATES ---
        if (currentSimDay % 7 === 1 && currentSimDay > 1) {
            // Reset Ponzi scheme weekly flag
            if(tempState.activeScheme?.schemeId === 'ponzi') {
                 if (!tempState.activeScheme.ponzi_hasPaidThisWeek) {
                    tempState.activeScheme.ponzi_panicMeter = clamp((tempState.activeScheme.ponzi_panicMeter || 0) + 30, 0, 100);
                    logsToAdd.push({ day: currentSimDay, message: 'Вы не произвели еженедельную выплату по схеме Понци! Паника инвесторов резко выросла.', type: 'event'});
                 }
                 tempState.activeScheme.ponzi_hasPaidThisWeek = false;
            }
             // Pay for rent
            if (tempState.hasRentedApartment) {
                if (tempState.money >= 50) {
                    tempState.money -= 50;
                    logsToAdd.push({ day: currentSimDay, message: 'Вы оплатили недельную аренду комнаты ($50).', type: 'system' });
                } else {
                    tempState.hasRentedApartment = false;
                    logsToAdd.push({ day: currentSimDay, message: 'У вас не хватило денег на аренду. Вы снова на улице.', type: 'event' });
                }
            }
            if (tempState.hasRentedOffice) {
                if (tempState.money >= 200) {
                    tempState.money -= 200;
                    logsToAdd.push({ day: currentSimDay, message: 'Вы оплатили недельную аренду офиса ($200).', type: 'system' });
                } else {
                    tempState.hasRentedOffice = false;
                    if(tempState.itProject.isActive) tempState.itProject.isFrozen = true;
                    logsToAdd.push({ day: currentSimDay, message: 'У вас не хватило денег на аренду офиса. Ваш IT проект заморожен.', type: 'event' });
                }
            }
             // Pay for chef
            if (tempState.hasPersonalChef) {
                if (tempState.money >= 500) {
                    tempState.money -= 500;
                } else {
                    tempState.hasPersonalChef = false;
                    logsToAdd.push({ day: currentSimDay, message: 'Вы не смогли заплатить повару. Он уволился.', type: 'event' });
                }
            }
             // Get office job salary
            if (tempState.hasJob) {
                const job = jobs.find(j => j.id === tempState.jobApplication?.jobId);
                if (job) {
                    tempState.money += job.salary * 7;
                    logsToAdd.push({ day: currentSimDay, message: `Вы получили недельную зарплату: $${job.salary * 7}.`, type: 'system' });
                }
            }
        }
    }
    
    // --- BATCH UPDATES (end of simulation period) ---
    tempState.day += daysToSimulate;

    if (isBusinessMode && tempState.company) {
        let allCompanies = [tempState.company, ...tempState.competitors].filter(Boolean) as Company[];
        
        allCompanies = allCompanies.map(comp => {
            if (comp.isBankrupt) return comp;
            const { personnel, service, interior, assortment } = comp.metrics;
            const priceFactor = 2.5 - comp.priceMultiplier; 
            const baseAttraction = (personnel * 0.1) + (service * 0.3) + (interior * 0.2) + (assortment * 0.4);
            comp.attractivenessRating = baseAttraction * priceFactor;
            return comp;
        });

        const totalAttractivenessAfterUpdate = allCompanies.filter(c => !c.isBankrupt).reduce((sum, comp) => sum + (comp.attractivenessRating || 0), 0);
        let totalDividendPayout = 0;

        allCompanies = allCompanies.map(comp => {
            if (comp.isBankrupt) return comp;
            comp.marketShare = totalAttractivenessAfterUpdate > 0 ? (comp.attractivenessRating || 0) / totalAttractivenessAfterUpdate : 0;
            comp.marketShareHistory.push(comp.marketShare);

            const totalMarketCustomers = 5000;
            comp.customerFlow = Math.floor(totalMarketCustomers * comp.marketShare);
            const averageCheck = (comp.metrics.interior + comp.metrics.assortment) / 2 * comp.priceMultiplier;
            const revenue = comp.customerFlow * averageCheck * daysToSimulate;

            const opExBase = 1000 * daysToSimulate;
            const opExMetrics = ((Math.pow(comp.metrics.personnel / 50, 2) + Math.pow(comp.metrics.service / 50, 2) + Math.pow(comp.metrics.interior / 50, 2) + Math.pow(comp.metrics.assortment / 50, 2)) * 5000);
            const opEx = opExBase + opExMetrics;

            const margin = 0.4 + (comp.priceMultiplier - 1.0) * 0.1;
            const netProfit = (revenue * margin) - opEx;

            comp.capital += netProfit;
            comp.revenueHistory.push(revenue);
            comp.netProfitHistory.push(netProfit);
            
            if (comp.isIPO && tempState.day % 15 === 0 && netProfit > 0) {
                const dividendPerShare = (netProfit * 0.1) / comp.shares.total;
                const playerShares = comp.isPlayer ? comp.shares.playerOwned : (tempState.portfolio[comp.id]?.shares || 0);
                const playerDividend = playerShares * dividendPerShare;
                if (playerDividend > 0) {
                    tempState.money += playerDividend;
                    totalDividendPayout += playerDividend;
                }
            }

            if (comp.isPlayer) logsToAdd.push({ day: tempState.day, message: `Ваша выручка: $${revenue.toLocaleString('en-US', {maximumFractionDigits: 0})}. Прибыль: $${netProfit.toLocaleString('en-US', {maximumFractionDigits: 0})}.`, type: 'business' });
            
            if (!comp.isIPO) {
                const avgRevenueForIPO = (comp.revenueHistory.slice(-4).reduce((a, b) => a + b, 0) / 4) || 0;
                if (avgRevenueForIPO > 400000 && netProfit > 0) {
                    comp.isIPO = true;
                    comp.shares.onMarket = comp.shares.total * 0.4;
                    logsToAdd.push({ day: tempState.day, message: `Компания-конкурент "${comp.name}" вышла на биржу (IPO).`, type: 'business' });
                }
            }

            if (comp.capital < 0) {
                comp.isBankrupt = true;
                logsToAdd.push({ day: tempState.day, message: `Компания "${comp.name}" обанкротилась!`, type: 'business' });
            };

            return comp;
        });
        
        if (totalDividendPayout > 0) logsToAdd.push({ day: tempState.day, message: `💰 Вы получили $${totalDividendPayout.toLocaleString('en-US', {maximumFractionDigits: 0})} в качестве дивидендов.`, type: 'business' });
        
        tempState.company = allCompanies.find(c => c.isPlayer)!;
        tempState.competitors = allCompanies.filter(c => !c.isPlayer);

    } else {
        const hungerLoss = 15;
        let ateToday = false;
        
        const groceries = tempState.inventory.find(i => i.id === 'groceries');
        if (groceries && groceries.quantity > 0) {
            tempState.hunger = 100;
            ateToday = true;
            groceries.quantity -= 1;
            if (groceries.quantity === 0) tempState.inventory = tempState.inventory.filter(i => i.id !== 'groceries');
            logsToAdd.push({ day: tempState.day, message: `Вы поели из запасов.`, type: 'system' });
        }
        
        if (ateToday) {
            tempState.daysWithoutFood = 0;
            tempState.deathByStarvationIn = 0;
        } else {
            tempState.hunger = clamp(tempState.hunger - hungerLoss, 0, 100);
        }

        tempState.hygiene = clamp(tempState.hygiene - 5, 0, 100);

        if (tempState.hunger <= 0) {
            const currentDaysWithoutFood = (tempState.daysWithoutFood || 0) + 1;
            tempState.daysWithoutFood = currentDaysWithoutFood;
            logsToAdd.push({ day: tempState.day, message: `Вы голодаете уже ${currentDaysWithoutFood} день. Здоровье ухудшается.`, type: 'event' });
            tempState.health = clamp(tempState.health - 20, 0, 100);
            if (currentDaysWithoutFood === 1) {
                const deathIn = Math.floor(Math.random() * 3) + 2;
                tempState.deathByStarvationIn = deathIn;
            }
            if (currentDaysWithoutFood >= tempState.deathByStarvationIn && tempState.deathByStarvationIn > 0) {
                tempState.isGameOver = true;
                tempState.gameoverMessage = `Вы не ели ${currentDaysWithoutFood} дня и умерли от голода.`;
            }
        }
        tempState.day++;
    }

    if (tempState.day % 15 === 1 && tempState.day > 1) {
        let allCompanies = [tempState.company, ...tempState.competitors].filter(Boolean) as Company[];
        
        // Global Market Event
        if (Math.random() < 0.3) {
            const event = marketEvents[Math.floor(Math.random() * marketEvents.length)];
            logsToAdd.push({ day: tempState.day, message: `📈 БИРЖЕВЫЕ НОВОСТИ: ${event.text}`, type: 'business'});
            allCompanies = allCompanies.map(comp => {
                if (comp.isIPO && (event.type === 'all' || event.type === 'sector' && event.sectorId === comp.sectorId)) {
                    comp.shares.price = Math.max(1, comp.shares.price * (1 + event.effect));
                }
                return comp;
            });
        }

        allCompanies = allCompanies.map(comp => {
            if (comp.isIPO && !comp.isPlayer && Math.random() < 0.5) { 
                const sharesToSell = Math.floor((comp.shares.total - comp.shares.onMarket - (tempState.portfolio[comp.id]?.shares || 0)) * (Math.random() * 0.05));
                if (sharesToSell > 0) {
                    comp.shares.onMarket += sharesToSell;
                    logsToAdd.push({ day: tempState.day, message: `Владельцы компании "${comp.name}" продали ${sharesToSell.toLocaleString()} акций.`, type: 'business' });
                }
            }
            return comp;
        });
        tempState.company = allCompanies.find(c => c.isPlayer) ?? tempState.company;
        tempState.competitors = allCompanies.filter(c => !c.isPlayer);
    }
    
    // --- STOCK MARKET UPDATES ---
    let allCompanies = [tempState.company, ...tempState.competitors].filter(Boolean) as Company[];
    
    // Daily price changes for stocks
    allCompanies = allCompanies.map(comp => {
        if (comp.isIPO) {
            const { netProfitHistory, capital, shares } = comp;
            const lastProfit = netProfitHistory[netProfitHistory.length - 1] || 0;
            const priceChangeFactor = (lastProfit / (capital > 0 ? capital : 1)) * 0.1 + (Math.random() - 0.5) * 0.1;
            let newPrice = shares.price * (1 + priceChangeFactor);
            
            if (newPrice > 100 && shares.price <= 100 && Math.random() < 0.2) {
                newPrice /= 2;
                comp.shares.total *= 2;
                if (comp.isPlayer) comp.shares.playerOwned *= 2;
                else if (tempState.portfolio[comp.id]) tempState.portfolio[comp.id].shares *= 2;
                comp.shares.onMarket *= 2;
                logsToAdd.push({ day: tempState.day, message: `⚠️ Акции компании "${comp.name}" разделились 2-к-1! Цена скорректирована.`, type: 'business' });
            }

            comp.shares.price = Math.max(1, newPrice);
            comp.shares.priceHistory.push(comp.shares.price);
        }
        return comp;
    });

    tempState.company = allCompanies.find(c => c.isPlayer) ?? tempState.company;
    tempState.competitors = allCompanies.filter(c => !c.isPlayer);

    // --- FINAL DAY UPDATES ---
    tempState.actionsLeft = 5;

    if (tempState.hasJob) {
        tempState.daysWorkedOffice += daysToSimulate;
    }
    
    logsToAdd.push({ day: tempState.day, message: `Состояние: З:${Math.floor(tempState.health)}, С:${Math.floor(tempState.hunger)}, Г:${Math.floor(tempState.hygiene)}, М:${Math.floor(tempState.motivation)}, $:${tempState.money.toFixed(2)}`, type: 'system' });
    
    // AI Storyteller check
    if (tempState.hasDarkBusiness && tempState.day > tempState.lastStoryEventDay + 7) {
        try {
            const storyInput: z.infer<typeof StoryEventInputSchema> = {
                day: tempState.day,
                money: tempState.money,
                factionRelations: tempState.factionRelations,
                darkBusinessType: tempState.darkBusinessType as 'drugs' | 'weapons',
                darkBusinessInventory: tempState.darkBusinessInventory,
                darkBusinessCouriers: tempState.darkBusinessCouriers,
            };
            
            const storyResult = await generateStoryEvent(storyInput);
            
            if (storyResult.shouldTrigger && storyResult.eventName && storyResult.eventDescription && storyResult.optionAText && storyResult.optionBText) {
                const aiEvent: AIStoryEvent = {
                    id: `ai-story-${tempState.day}`,
                    isAI: true,
                    name: storyResult.eventName,
                    description: storyResult.eventDescription,
                    optionA: { text: storyResult.optionAText, execute: (s) => ({ newState: { factionRelations: {...s.factionRelations, bandits: s.factionRelations.bandits + 10} }, log: "Вы решили сотрудничать. Бандиты довольны."}) },
                    optionB: { text: storyResult.optionBText, execute: (s) => ({ newState: { factionRelations: {...s.factionRelations, bandits: s.factionRelations.bandits - 20} }, log: "Вы отказались. Это может привести к войне."}) },
                };
                setCurrentEvent(aiEvent);
                tempState.lastStoryEventDay = tempState.day;
            }
        } catch (e) {
            console.error("AI Story generation failed:", e);
            addLog(tempState.day, "Ошибка при генерации сюжетного события.", 'ai');
        }
    }


    applyStateChanges(tempState);
    logsToAdd.forEach(l => addLog(l.day, l.message, l.type));
    
    if (!checkEndConditions(tempState)) {
         saveGame(false, tempState, [...logsToAdd.map(l => ({ ...l, id: Date.now().toString() + Math.random()})), ...logs]);
    }
    setIsProcessing(false);

  }, [state, isProcessing, addLog, applyStateChanges, checkEndConditions, saveGame, toast, logs]);
  
  const attemptInterview = (job: Job) => {
    if (isProcessing || !job.requirements(state) || state.actionsLeft <= 0 || state.interviewCooldownUntil > state.day) return;
    setIsProcessing(true);
    
    let successChance = 0.1 + (state.charisma.level - 3) * 0.1 + (state.motivation - 70) / 100;
    
    let finalState: Partial<GameState> = { actionsLeft: state.actionsLeft - 1 };
    let logMessage = '';

    if (Math.random() < successChance) {
        finalState.hasJob = true;
        finalState.jobApplication = { jobId: job.id, dayApplied: state.day }; 
        finalState.motivation = clamp(state.motivation + 30, 0, 100);
        logMessage = `🎉 УСПЕХ! 'Вы приняты!' - говорят вам. Вы получили работу "${job.title}"! Ваша жизнь меняется прямо сейчас.`;
    } else {
        finalState.motivation = clamp(state.motivation - 20, 0, 100);
        finalState.interviewCooldownUntil = state.day + 3;
        logMessage = `🔥 ПРОВАЛ. 'Мы вам перезвоним.' - стандартный ответ. Вы не получили работу. Повторная попытка через 3 дня.`;
    }
    
    applyStateChanges(finalState);
    addLog(state.day, logMessage, 'event');
    checkEndConditions({ ...state, ...finalState });
    
    setTimeout(() => setIsProcessing(false), 300);
  };
  
  const handleEventChoice = (choice: 'A' | 'B') => {
    if (!currentEvent || isProcessing) return;
    setIsProcessing(true);

    const chosenOption = choice === 'A' ? currentEvent.optionA : currentEvent.optionB;
    const { newState, log } = chosenOption.execute(state);
    
    let tempState = {...state, ...newState};

    if ('hunger' in newState && (newState.hunger || 0) > state.hunger) {
        tempState.daysWithoutFood = 0;
        tempState.deathByStarvationIn = 0;
    }

    applyStateChanges(tempState);
    addLog(state.day, log, 'event');
    setCurrentEvent(null);
    setAdvice(null);
    
    setTimeout(() => {
        checkEndConditions(tempState);
        setIsProcessing(false);
    }, 300);
  };

  const getAIAdvice = async () => {
    if (!currentEvent || isProcessing || 'isAI' in currentEvent) return;
    setIsProcessing(true);
    addLog(state.day, 'Обращение к ИИ за советом...', 'ai');
    try {
      const result = await adviseOnRandomEvent({
        eventDescription: currentEvent.description,
        playerHealth: state.health,
        playerHunger: state.hunger,
        playerHygiene: state.hygiene,
        playerMoney: state.money,
        optionA: currentEvent.optionA.text,
        optionB: currentEvent.optionB.text,
      });
      setAdvice(result);
    } catch (error) {
      console.error("AI advice error:", error);
      addLog(state.day, 'Не удалось получить совет от ИИ.', 'ai');
      toast({
        title: "Ошибка ИИ",
        description: "Не удалось получить совет. Попробуйте еще раз.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false);
    }
  };

  const clearAdvice = () => setAdvice(null);
  
  const resetGame = (origin: PlayerOrigin, name: string) => {
    let baseState = getInitialState();
    baseState.name = name;
    baseState.origin = origin;
    switch(origin) {
        case 'worker': baseState.dexterity = getInitialSkill(2); break;
        case 'office-worker': baseState.charisma = getInitialSkill(2); baseState.hygiene = 50; break;
        case 'soldier': baseState.health = 110; baseState.motivation = 30; break;
    }
    dispatch({ type: 'RESET', payload: baseState });
    logDispatch({ type: 'RESET_LOGS', payload: [{ day: 1, message: 'Вы просыпаетесь на холодной скамейке. Нужно что-то делать, чтобы выжить.', type: 'system' as const, id: 'start'}] });
    setCurrentEvent(null);
    setAdvice(null);
    setShowGame(true);
    nukeSave();
  };

  const continueGame = () => {
    try {
        const savedGame = localStorage.getItem(SAVE_GAME_KEY);
        if (savedGame) {
            const { state: savedState, logs: savedLogs } = JSON.parse(savedGame);
            const mergedState = { ...getInitialState(), ...savedState };
            dispatch({ type: 'RESET', payload: mergedState });
            logDispatch({ type: 'RESET_LOGS', payload: savedLogs });
            setShowGame(true);
        }
    } catch (error) {
        console.error("Failed to load game:", error);
        toast({ title: 'Ошибка загрузки', description: 'Не удалось загрузить сохранение.', variant: "destructive" });
    }
  };
  
  const quitGame = () => {
      saveGame(true, state, logs);
      setShowGame(false);
  };
  
  const handleConflictChoice = (choice: ConflictChoice) => {
    if (!state.activeConflict || state.activeConflict.stage !== 'intro' || isProcessing) return;
    setIsProcessing(true);
    let tempState = {...state};
    let { newState, log, xp } = choice.execute(tempState);
    
    if (tempState.health - (tempState.health - (newState.health || tempState.health)) <= 0 && tempState.hasFullInsurance) {
        newState.money = (newState.money || tempState.money) + 500;
        log += ' Ваша страховка покрыла расходы на лечение. Вы получили $500.';
    }

    tempState = {...tempState, ...newState};
    if (xp) {
        const { skillState, log: xpLog } = addXpToState(tempState, xp.skill, xp.amount);
        tempState[xp.skill] = skillState;
        if (xpLog) addLog(tempState.day, xpLog, 'system');
    }
    
    tempState.activeConflict = { ...state.activeConflict, stage: 'result', resultLog: log };
    applyStateChanges(tempState);

    setIsProcessing(false);
  };

  const closeConflict = () => {
    if (!state.activeConflict || state.activeConflict.stage !== 'result') return;
    const log = state.activeConflict.resultLog || "Конфликт завершен.";
    const finalState = { ...state, activeConflict: null, actionsLeft: state.actionsLeft > 0 ? state.actionsLeft - 1 : 0 };
    applyStateChanges(finalState);
    addLog(state.day, log, 'event');
    checkEndConditions(finalState);
  };
  
  const closeGiftModal = () => {
    if (!state.activeGift) return;
    applyStateChanges({ activeGift: null });
  }

  const transferMoneyToStorage = (amount: number) => {
    const transferAmount = Math.min(state.money, amount);
    if (transferAmount <= 0) return;
    applyStateChanges({ money: state.money - transferAmount, storage: { ...state.storage, money: state.storage.money + transferAmount } });
    addLog(state.day, `Вы перевели $${transferAmount.toFixed(2)} в хранилище.`, 'system');
  };

  const transferMoneyFromStorage = (amount: number) => {
    const transferAmount = Math.min(state.storage.money, amount);
    if (transferAmount <= 0) return;
    applyStateChanges({ money: state.money + transferAmount, storage: { ...state.storage, money: state.storage.money - transferAmount } });
    addLog(state.day, `Вы взяли $${transferAmount.toFixed(2)} из хранилища.`, 'system');
  };

  const moveItemToStorage = (itemId: string) => {
    // This is a simplified logic, a more robust solution would be better
    const item = state.inventory.find(i => i.id === itemId);
    if (!item) return;
    const newInventory = state.inventory.map(i => i.id === itemId ? {...i, quantity: i.quantity - 1} : i).filter(i => i.quantity > 0);
    const newStorageItems = [...state.storage.items];
    const itemInStorage = newStorageItems.find(i => i.id === itemId);
    if (itemInStorage) itemInStorage.quantity += 1; else newStorageItems.push({ ...item, quantity: 1 });
    applyStateChanges({ inventory: newInventory, storage: { ...state.storage, items: newStorageItems } });
    addLog(state.day, `Вы переместили "${item.name}" в хранилище.`, 'system');
  };
  
  const moveItemFromStorage = (itemId: string) => {
    const item = state.storage.items.find(i => i.id === itemId);
    if (!item) return;
    const newStorageItems = state.storage.items.map(i => i.id === itemId ? {...i, quantity: i.quantity - 1} : i).filter(i => i.quantity > 0);
    const newInventory = [...state.inventory];
    const itemInInventory = newInventory.find(i => i.id === itemId);
    if (itemInInventory) itemInInventory.quantity += 1; else newInventory.push({ ...item, quantity: 1 });
    applyStateChanges({ inventory: newInventory, storage: { ...state.storage, items: newStorageItems } });
    addLog(state.day, `Вы взяли "${item.name}" из хранилища.`, 'system');
  };

  const chooseDarkBusinessType = (type: DarkBusinessType) => {
      if (isProcessing) return;
      setIsProcessing(true);
      let payload: Partial<GameState> = {};
      if (type === 'select_dark') {
        payload = { darkBusinessType: 'select_dark', hasDarkBusiness: true };
        addLog(state.day, 'Вы решили пойти по кривой дорожке. Нужно выбрать специализацию.', 'event');
      } else if (type === 'drugs' || type === 'weapons') {
        const cost = 500;
        if (state.money < cost) {
            toast({ title: "Недостаточно средств", description: `Требуется $${cost}.`, variant: "destructive" });
            setIsProcessing(false); return;
        }
        payload = { money: state.money - cost, darkBusinessType: type, hasDarkBusiness: true, motivation: clamp(state.motivation + 10, 0, 100) };
        addLog(state.day, `Вы вложили $${cost} и запустили нелегальное предприятие по продаже ${type === 'drugs' ? 'наркотиков' : 'оружия'}.`, 'event');
      }
      applyStateChanges(payload);
      setTimeout(() => setIsProcessing(false), 300);
  }

  const buyBusinessInventory = () => {
    if (isProcessing || state.actionsLeft <= 0 || !state.hasDarkBusiness || state.isDarkBusinessPaused || state.money < 300) return;
    setIsProcessing(true);
    applyStateChanges({ money: state.money - 300, darkBusinessInventory: state.darkBusinessInventory + 1, actionsLeft: state.actionsLeft - 1 });
    addLog(state.day, `Вы закупили 1 ед. товара для своего бизнеса.`, 'action');
    setTimeout(() => setIsProcessing(false), 300);
  }
  
  const hireCourier = () => {
    if (isProcessing || state.actionsLeft <= 0 || !state.hasDarkBusiness || state.isDarkBusinessPaused || state.money < 500) return;
    setIsProcessing(true);
    const newCourierCount = (state.darkBusinessCouriers || 0) + 1;
    applyStateChanges({ money: state.money - 500, darkBusinessCouriers: newCourierCount, actionsLeft: state.actionsLeft - 1 });
    addLog(state.day, `Вы наняли нового курьера. Теперь у вас ${newCourierCount} в команде.`, 'action');
    setTimeout(() => setIsProcessing(false), 300);
  }

  const workAsCourier = () => {
      if (isProcessing || state.actionsLeft <= 0 || !state.hasDarkBusiness || state.isDarkBusinessPaused) return;
      setIsProcessing(true);
      setTimeout(() => {
        if (Math.random() < 0.10) {
            const arrestEvent = conflictEvents.find(e => e.id === 'courier_arrest');
            if (arrestEvent) {
               applyStateChanges({ activeConflict: { event: arrestEvent, stage: 'intro' }, actionsLeft: state.actionsLeft - 1 });
               addLog(state.day, 'Вас остановила полиция во время доставки!', 'event');
            }
        } else {
            applyStateChanges({ actionsLeft: state.actionsLeft - 1, money: state.money + 150, taxRisk: state.taxRisk + 15 });
            addLog(state.day, `Вы успешно выполнили доставку и заработали $150.`, 'action');
        }
        setIsProcessing(false);
      }, 300);
  }
  
  const launderMoney = () => {
      if (isProcessing || state.actionsLeft <= 0 || !state.hasDarkBusiness || state.money < 100) return;
      setIsProcessing(true);
      applyStateChanges({ money: state.money - 100, taxRisk: Math.max(0, state.taxRisk - 50), actionsLeft: state.actionsLeft - 1 });
      addLog(state.day, `Вы потратили $100 на 'консультационные услуги', снизив риск налоговой проверки.`, 'action');
      setTimeout(() => setIsProcessing(false), 300);
  }

  const toggleBusinessPause = () => {
    if (isProcessing || !state.hasDarkBusiness) return;
    const newPausedState = !state.isDarkBusinessPaused;
    applyStateChanges({ isDarkBusinessPaused: newPausedState });
    addLog(state.day, newPausedState ? 'Вы приостановили теневой бизнес.' : 'Вы возобновили теневой бизнес.', 'action');
  }

  const skipJailTime = () => {
    if (!state.inJail || isProcessing) return;
    setIsProcessing(true);
    let tempState = { ...state };
    let daysToSkip = tempState.daysInJail;
    let finalDay = tempState.day + daysToSkip;
    for (let i = 0; i < daysToSkip; i++) addLog(tempState.day + i + 1, `День ${tempState.day + i + 1}: Вы в тюрьме.`, 'system');
    tempState.day = finalDay;
    tempState.inJail = false;
    tempState.daysInJail = 0;
    tempState.actionsLeft = 5;
    applyStateChanges(tempState);
    addLog(finalDay, "Вы вышли из тюрьмы. Свобода!", 'event');
    setIsProcessing(false);
  }

  const startITProject = (type: 'app' | 'website') => {
    if (isProcessing || !state.hasRentedOffice && !state.hasOffice) return;
    setIsProcessing(true);
    const { skillState, log } = addXpToState(state, 'intelligence', 50);
    if(log) addLog(state.day, log, 'system');
    applyStateChanges({ intelligence: skillState, itProject: { isActive: true, isFrozen: false, type: type, daysInDevelopment: 0, investedAmount: 0, bugs: 5 } });
    addLog(state.day, `Вы начали разработку нового проекта: ${type === 'app' ? 'мобильное приложение' : 'веб-сайт'}.`, 'action');
    setIsProcessing(false);
  }
  
  const spendActionPoint = () => {
    if (state.actionsLeft > 0) applyStateChanges({ actionsLeft: state.actionsLeft - 1 });
  }

  const fixBugs = (score: number) => {
    if (isProcessing || !state.itProject?.isActive) return;
    
    let tempState = {...state};
    
    if (tempState.actionsLeft <= 0) {
      toast({ title: "Нет очков действия", variant: "destructive" });
      return;
    }
    tempState.actionsLeft = tempState.actionsLeft - 1;
    
    const bugsFixedBasedOnScore = Math.floor(score / 2);
    const intelligenceBonus = Math.floor(tempState.intelligence.level / 2);
    const totalBugsFixed = bugsFixedBasedOnScore + intelligenceBonus;
    
    const currentBugs = tempState.itProject?.bugs || 0;
    const newBugCount = Math.max(0, currentBugs - totalBugsFixed);
    const actualFixed = currentBugs - newBugCount;

    const { skillState, log } = addXpToState(tempState, 'intelligence', score * 2);
    tempState.intelligence = skillState;
    if(log) addLog(tempState.day, log, 'system');
    
    if (tempState.itProject) {
        tempState.itProject.bugs = newBugCount;
    }
    
    applyStateChanges(tempState);

    if (actualFixed > 0) {
      addLog(state.day, `🐞 Тестирование завершено. Вы исправили ${actualFixed} багов. Осталось: ${newBugCount}.`, 'action');
      toast({ title: "Тестирование успешно", description: `Исправлено багов: ${actualFixed}.` });
    } else {
      addLog(state.day, `Вы не смогли найти и исправить ни одного бага.`, 'action');
      toast({ title: "Тестирование не удалось", description: "Не удалось исправить ни одного бага.", variant: "destructive" });
    }
  }

  const sellITProject = () => {
      if (isProcessing || !state.itProject?.isActive) return;
      setIsProcessing(true);
      const { daysInDevelopment, investedAmount, type, bugs } = state.itProject;
      
      let finalState: Partial<GameState> = {};
      let saleMessage = '';

      if (daysInDevelopment < 8 && Math.random() < 0.25) {
          const debtAmount = 5000 + Math.floor(Math.random() * 5001);
          finalState = { itProject: getInitialState().itProject, loanSharkDebt: state.loanSharkDebt + debtAmount, daysSinceLoanSharkPayment: 0, motivation: clamp(state.motivation - 50, 0, 100) };
          saleMessage = `Вы продали сырой проект не тем людям. Они в ярости от качества. Вас поставили на счетчик. Вы должны им $${debtAmount}.`;
          toast({ title: "🔥 КАТАСТРОФА!", description: "Вас поставили на счетчик за некачественную работу.", variant: "destructive", duration: 10000 });
      } else {
          const potentialPrice = (daysInDevelopment * 50 + investedAmount + state.intelligence.level * 100) * (type === 'app' ? 1.5 : 1.1);
          const finalPrice = Math.floor(potentialPrice * Math.max(0.05, 1 - (bugs * 0.05)) * (0.8 + Math.random() * 0.9));
          const { skillState, log } = addXpToState(state, 'intelligence', 100);
          if(log) addLog(state.day, log, 'system');
          
          if (bugs > 20 && finalPrice < potentialPrice * 0.2) {
              saleMessage = `Инвесторы были готовы заплатить $${potentialPrice.toFixed(0)}, но из-за огромного количества багов и недоработок ваш проект выкупили всего за $${Math.min(finalPrice, 50).toFixed(2)} на запчасти.`;
          } else {
              saleMessage = `👍 Неплохо. Местный бизнес приобрел ваш проект для своих нужд за $${finalPrice.toFixed(2)}.`;
          }
          finalState = { ...finalState, intelligence: skillState, money: state.money + finalPrice, itProject: getInitialState().itProject, motivation: clamp(state.motivation + 50, 0, 100) };
          toast({ title: "✅ Проект продан", description: saleMessage });
      }

      applyStateChanges(finalState);
      addLog(state.day, saleMessage, 'event');
      setTimeout(() => {
          checkEndConditions({ ...state, ...finalState });
          setIsProcessing(false);
      }, 300);
  }

  const startScheme = (schemeId: SchemeId) => {
    if (isProcessing || state.actionsLeft < 3 || state.activeScheme?.isActive) return;
    setIsProcessing(true);
    
    const schemeInfo = schemes[schemeId];
    if (!schemeInfo) {
      setIsProcessing(false);
      return;
    }
    
    const canStart = (schemeInfo.requiredSkill === 'intelligence' ? (state.intelligence?.level || 0) >= schemeInfo.requiredSkillLevel : (state.charisma?.level || 0) >= schemeInfo.requiredSkillLevel);
    if (!canStart) {
        toast({ title: "Требования не выполнены", variant: "destructive"});
        setIsProcessing(false);
        return;
    }
    
    let newScheme: ActiveScheme = {
      schemeId: schemeId,
      dayStarted: state.day,
      isActive: true,
      threat: 5, // General risk level
      completedNodes: [],
    };
    
    if (schemeId === 'ponzi') {
        newScheme.ponzi_capital = 50000;
        newScheme.ponzi_panicMeter = 10;
        newScheme.ponzi_payoutCycles = 0;
        newScheme.ponzi_hasPaidThisWeek = false;
    } else if (schemeId === 'tax_fraud') {
        newScheme.tax_auditRisk = 5;
        newScheme.tax_launderedAmount = 0;
        newScheme.tax_evidence = 0;
    } else if (schemeId === 'insider_trading') {
        newScheme.lastBreachAttemptDay = -1;
        newScheme.insider_quality = 0;
    }

    applyStateChanges({ activeScheme: newScheme, actionsLeft: state.actionsLeft - 3 });
    addLog(state.day, `Вы начали подготовку к афере "${schemeInfo.name}". Это потребует времени и сил.`, 'event');
    setIsProcessing(false);
  }

  const cancelScheme = () => {
    if (isProcessing || !state.activeScheme?.isActive) return;
    setIsProcessing(true);
    const schemeName = schemes[state.activeScheme.schemeId].name;
    applyStateChanges({ activeScheme: null });
    addLog(state.day, `Вы отменили аферу "${schemeName}". Весь прогресс потерян.`, 'event');
    toast({ title: "Афера отменена", variant: "destructive"});
    setIsProcessing(false);
  }

  const advanceSchemeNode = (nodeId: string, success: boolean, data?: any) => {
      if (isProcessing || !state.activeScheme?.isActive) return;
      setIsProcessing(true);
      
      const schemeId = state.activeScheme.schemeId;
      const schemeInfo = schemes[schemeId];
      const nodeInfo = schemeInfo.nodes.find(n => n.id === nodeId);

      if (!nodeInfo) {
        setIsProcessing(false);
        return;
      }
      
      let tempState: GameState = {...state};
      let activeScheme: ActiveScheme = {...tempState.activeScheme};
      let logMessage = '';
      
      if (nodeInfo.apCost > 0 && tempState.actionsLeft < nodeInfo.apCost) {
          toast({ title: "Недостаточно ОД", variant: 'destructive'});
          setIsProcessing(false);
          return;
      }

      tempState.actionsLeft -= nodeInfo.apCost;
      activeScheme.threat = (activeScheme.threat || 0) + 5;
      
      switch(nodeId) {
          // --- PONZI ---
          case 'ponzi_1_launch':
            activeScheme.ponzi_capital = (activeScheme.ponzi_capital || 0) + (100000 + (tempState.charisma.level * 5000));
            logMessage = `Вы запустили рекламную кампанию. Внимание привлечено, капитал увеличен.`;
            activeScheme.completedNodes.push(nodeId);
            break;
          case 'ponzi_2_payout': {
            const payoutAmount = (activeScheme.ponzi_capital || 0) * 0.1;
            if (tempState.money < payoutAmount) { toast({title: "Недостаточно денег", variant: "destructive"}); setIsProcessing(false); return; }
            tempState.money -= payoutAmount;
            activeScheme.ponzi_panicMeter = Math.max(0, (activeScheme.ponzi_panicMeter || 0) - 20);
            activeScheme.ponzi_hasPaidThisWeek = true;
            activeScheme.ponzi_payoutCycles = (activeScheme.ponzi_payoutCycles || 0) + 1;
            logMessage = 'Выплаты произведены. Инвесторы довольны.';
            break;
          }
          case 'ponzi_3_attract': {
            const newCapital = 100000 + (tempState.charisma.level * 10000);
            activeScheme.ponzi_capital = (activeScheme.ponzi_capital || 0) + newCapital;
            activeScheme.ponzi_panicMeter = Math.max(0, (activeScheme.ponzi_panicMeter || 0) - 15);
            logMessage = `Новый крупный инвестор вложился в вашу схему, принеся $${newCapital.toLocaleString()}.`;
            activeScheme.completedNodes.push(nodeId);
            break;
          }
          case 'ponzi_4_obfuscate':
             if (Math.random() < 0.5 + (tempState.intelligence.level - 10) * 0.05) {
                activeScheme.threat = (activeScheme.threat || 0) - 20;
                logMessage = 'Финансовые отчеты подделаны. Следы запутаны.';
             } else {
                activeScheme.ponzi_panicMeter = (activeScheme.ponzi_panicMeter || 0) + 10;
                logMessage = 'Ваша подделка вызвала подозрения. Паника растет.';
             }
             activeScheme.completedNodes.push(nodeId);
            break;
          case 'ponzi_5_rumors':
             if (Math.random() < 0.5 + (tempState.charisma.level - 10) * 0.05) {
                activeScheme.ponzi_panicMeter = Math.max(0, (activeScheme.ponzi_panicMeter || 0) - 10);
                logMessage = 'Слухи о слиянии успокоили рынок.';
             } else {
                activeScheme.ponzi_panicMeter = (activeScheme.ponzi_panicMeter || 0) + 20;
                logMessage = 'Ваши слухи вызвали обратный эффект и спровоцировали панику!';
             }
             activeScheme.completedNodes.push(nodeId);
             break;
          case 'ponzi_finale':
            if (Math.random() < (0.3 + tempState.dexterity.level * 0.02 - (activeScheme.ponzi_panicMeter || 0) * 0.01)) {
                const earnings = activeScheme.ponzi_capital || 0;
                logMessage = `Выход удался! Вы скрылись с капиталом пирамиды в размере $${earnings.toLocaleString()}.`;
                tempState.money += earnings;
                tempState.activeScheme = null;
            } else {
                logMessage = 'Провал! Вас арестовали при попытке скрыться.';
                tempState.activeScheme = null;
                tempState.inJail = true;
                tempState.daysInJail = 15;
            }
            break;
          // --- INSIDER TRADING ---
          case 'insider_1_source':
            activeScheme.insider_windowTimer = 7;
            logMessage = 'Источник найден. Окно возможности открыто на 7 дней.';
            activeScheme.completedNodes.push(nodeId);
            break;
          case 'insider_2_breach':
          case 'insider_3_intercept':
          case 'insider_4_synthesis':
            logMessage = 'Действие выполнено, данные собираются.';
            activeScheme.completedNodes.push(nodeId);
             break;
          case 'insider_finale':
             if (activeScheme.completedNodes.includes('insider_4_synthesis')) {
                const baseEarnings = 250000;
                const earnings = Math.floor(baseEarnings * (activeScheme.insider_quality || 0));
                tempState.money += earnings;
                logMessage = `Сделка совершена! Качество инсайда x${(activeScheme.insider_quality || 0).toFixed(2)} принесло вам $${earnings.toLocaleString()}`;
                tempState.activeScheme = null;
             } else {
                logMessage = 'Недостаточно информации для совершения сделки.';
             }
             break;
          // --- TAX FRAUD ---
            case 'tax_1_shell':
                activeScheme.completedNodes = activeScheme.completedNodes.filter(id => id !== 'tax_2_transfer');
                activeScheme.completedNodes.push(nodeId);
                activeScheme.tax_evidence = 0;
                logMessage = 'Вы потратили время на создание новых подставных компаний. Улики уничтожены, можно проводить новый перевод.';
                break;
            case 'tax_2_transfer':
                if (success && data) {
                    tempState.money += data.launderedAmount;
                    activeScheme.tax_launderedAmount = (activeScheme.tax_launderedAmount || 0) + data.launderedAmount;
                    activeScheme.tax_evidence = (activeScheme.tax_evidence || 0) + data.evidenceIncrease;
                    activeScheme.tax_auditRisk = (activeScheme.tax_auditRisk || 0) + data.riskIncrease;
                    logMessage = `Перевод успешен! Ваша доля: $${data.launderedAmount.toLocaleString()}. Улики и риск аудита выросли.`;
                } else {
                    activeScheme.tax_auditRisk = (activeScheme.tax_auditRisk || 0) + 25;
                    logMessage = `Перевод провален! Это привлекло серьезное внимание. Риск аудита резко вырос.`;
                }
                activeScheme.completedNodes = activeScheme.completedNodes.filter(id => id !== 'tax_1_shell');
                activeScheme.completedNodes.push(nodeId);
                break;
          case 'tax_4_bribe':
             if (tempState.money < 50000) { toast({title: "Недостаточно денег", variant: "destructive"}); setIsProcessing(false); return; }
             tempState.money -= 50000;
             activeScheme.tax_auditRisk = Math.max(0, (activeScheme.tax_auditRisk || 0) - 50);
             logMessage = 'Инспектор закрыл глаза на ваши дела... за определенную плату. Риск аудита резко снижен.';
             break;
           case 'tax_finale':
             logMessage = `Афера по отмыванию денег завершена. Вы успешно легализовали свои доходы.`;
             tempState.activeScheme = null;
            break;
          default:
            logMessage = `Узел "${nodeInfo.name}" активирован.`;
            break;
      }
      
      if(tempState.activeScheme) {
        tempState.activeScheme = activeScheme;
      }
      applyStateChanges(tempState);
      addLog(state.day, logMessage, 'action');
      
      if (checkEndConditions(tempState)) {
          setIsProcessing(false);
          return;
      }
      
      setIsProcessing(false);
  }


  const admin_addMoney = (amount: number) => { applyStateChanges({ money: state.money + amount }); addLog(state.day, `ADMIN: Добавлено $${amount}.`, 'system'); };
  const admin_setReputation = (faction: FactionId, value: number) => { applyStateChanges({ factionRelations: { ...state.factionRelations, [faction]: value } }); addLog(state.day, `ADMIN: Репутация с фракцией ${faction} установлена на ${value}.`, 'system'); };
  const admin_setStat = (stat: 'health' | 'hunger' | 'hygiene' | 'motivation', value: number) => { applyStateChanges({ [stat]: clamp(value, 0, 110) }); addLog(state.day, `ADMIN: Характеристика ${stat} установлена на ${value}.`, 'system'); };
  const admin_setSkillLevel = (skill: 'dexterity' | 'charisma' | 'intelligence', level: number) => { applyStateChanges({ [skill]: getInitialSkill(clamp(level, 1, 100)) }); addLog(state.day, `ADMIN: Уровень навыка ${skill} установлен на ${level}.`, 'system'); };
  const admin_triggerLoanSharkEvent = () => { setCurrentEvent(randomEvents.find(e => e.id === 'loan_shark_offer')); toast({ title: "ADMIN", description: "Loan shark event triggered." }); };
  const admin_triggerITDebtEvent = () => {
      const debtAmount = 5000 + Math.floor(Math.random() * 5001);
      applyStateChanges({ itProject: getInitialState().itProject, loanSharkDebt: state.loanSharkDebt + debtAmount, daysSinceLoanSharkPayment: 0, motivation: clamp(state.motivation - 50, 0, 100) });
      addLog(state.day, `ADMIN: Вы продали сырой проект не тем людям. Они в ярости от качества. Вас поставили на счетчик. Вы должны им $${debtAmount}.`, 'event');
      toast({ title: "ADMIN: IT Debt Triggered", description: "Вас поставили на счетчик за некачественную работу.", variant: "destructive" });
  }

  const checkForSave = useCallback(() => {
    try {
      const savedGame = localStorage.getItem(SAVE_GAME_KEY);
      if (savedGame) {
        const { state: savedState } = JSON.parse(savedGame);
        setLastSaveInfo({ day: savedState.day, money: savedState.money });
        setHasSave(true);
      } else {
        setHasSave(false);
        setLastSaveInfo(null);
      }
    } catch (error) { console.warn("Could not check for saved game:", error); setHasSave(false); setLastSaveInfo(null); }
  }, []);

  useEffect(() => { checkForSave(); }, [checkForSave]);
  
  useEffect(() => {
    if (!showGame) {
      checkForSave();
    }
  }, [showGame, checkForSave]);

  return (
    <GameContext.Provider value={{ state, logs, performAction, nextDay, resetGame, currentEvent, handleEventChoice, getAIAdvice, advice, isProcessing, clearAdvice, attemptInterview, showGame, setShowGame, hasSave, continueGame, quitGame, saveGame: () => saveGame(true, state, logs), nukeSave, lastSaveInfo, handleConflictChoice, closeConflict, transferMoneyToStorage, transferMoneyFromStorage, moveItemToStorage, moveItemFromStorage, admin_addMoney, admin_setReputation, admin_setStat, admin_setSkillLevel, chooseDarkBusinessType, buyBusinessInventory, hireCourier, workAsCourier, launderMoney, toggleBusinessPause, skipJailTime, startITProject, sellITProject, spendActionPoint, fixBugs, admin_triggerLoanSharkEvent, admin_triggerITDebtEvent, activeGift: state.activeGift, closeGiftModal, startScheme, advanceSchemeNode, cancelScheme }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
