'use server';
import type { AdviseOnRandomEventOutput } from "@/ai/flows/advise-on-random-event";

export interface Skill {
  level: number;
  xp: number;
  xpToNextLevel: number;
}

export interface Job {
    id: string;
    title: string;
    salary: number;
    requirements: (state: GameState) => boolean;
    reqsText: string;
}

export type Weather = 'Солнечно' | 'Дождь' | 'Мороз';

export type PlayerOrigin = 'worker' | 'office-worker' | 'soldier';

export type AddictionType = 'none' | 'cigarettes' | 'alcohol';

export type InjuryType = 'none' | 'broken_arm';

export type FactionId = 'bandits' | 'police';

export interface FactionRelations {
  bandits: number;
  police: number;
}

export interface FactionAlliance {
  faction: 'bandits' | 'police' | 'none';
  level: number; // 0-100, уровень доверия
  benefits: string[]; // получаемые бонусы
  missions: number; // выполненных миссий
  reputation: number; // репутация в фракции
}

export interface Companion {
    id: 'vasya';
    name: string;
    isRecruited: boolean;
    fedCount?: number;
    questActive?: boolean;
    questCompleted?: boolean;
    permanentBonus?: boolean;
}

export interface Enemy {
    id: string;
    name: string;
    type: 'business_rival' | 'gang_leader' | 'cop' | 'loan_shark';
    threat: number; // 0-100
    wealth: number; // их деньги
    methods: string[]; // как они атакуют
    allegiance?: 'criminal' | 'legal' | 'neutral';
    dayMet?: number;
    isActive: boolean;
}

export interface StoredItem {
  id: string;
  name: string;
  quantity: number;
}

export interface GameAction {
  id: string;
  name: string;
  description: string;
  category: 'resource' | 'needs' | 'social' | 'shop' | 'leisure' | 'business';
  subCategory?: ResourceSubCategory | ShopCategory;
  cost: number;
  bonus?: string;
  requirementsMet: (state: GameState, action?: GameAction) => boolean;
  isEquipped?: (state: GameState) => boolean;
  execute: (state: GameState, action: GameAction) => { newState: Partial<GameState>, log: string };
  payload?: any; // For complex actions
}

export interface RandomEvent {
    id: string;
    name: string;
    description: string;
    optionA: {
        text: string;
        execute: (state: GameState) => { newState: Partial<GameState>, log: string };
    };
    optionB: {
        text: string;
        execute: (state: GameState) => { newState: Partial<GameState>, log: string };
    };
}

export interface AIStoryEvent {
    id: string;
    isAI: true;
    name: string;
    description: string;
    optionA: {
        text: string;
        execute: (state: GameState) => { newState: Partial<GameState>, log: string };
    };
    optionB: {
        text: string;
        execute: (state: GameState) => { newState: Partial<GameState>, log: string };
    };
}

export interface Goal {
    id: string;
    title: string;
    description: string;
    isAchieved: (state: GameState) => boolean;
    getProgress: (state: GameState) => { value: number, max: number, text: string };
}

export type Advice = AdviseOnRandomEventOutput | null;

export type ResourceSubCategory = 'survival' | 'crime' | 'it' | 'business';
export type ShopCategory = 'needs' | 'tools' | 'real_estate' | 'black_market' | 'leisure';


export interface ConflictChoice {
  id: 'fight' | 'run' | 'pay' | 'talk' | 'bluff';
  text: string;
  requirements: (state: GameState) => boolean;
  reqsText: string;
  execute: (state: GameState) => {
    newState: Partial<GameState>;
    log: string;
    xp?: { skill: 'dexterity' | 'charisma' | 'intelligence'; amount: number };
  };
}

export interface ConflictEvent {
  id: string;
  name: string;
  description: string;
  opponents: { name: string; count: number };
  choices: ConflictChoice[];
}

export interface ActiveConflict {
  event: ConflictEvent;
  stage: 'intro' | 'result';
  resultLog?: string;
  resultState?: Partial<GameState>;
}

export type DarkBusinessType = 'none' | 'select_dark' | 'drugs' | 'weapons';

// --- NEW BUSINESS SIM TYPES ---
export type BusinessSectorId = 'retail' | 'tech' | 'energy' | 'utilities';

export interface CompanyMetrics {
    personnel: number;
    service: number;
    interior: number;
    assortment: number;
}

export interface PlayerPortfolio {
    [companyId: string]: {
        shares: number;
    }
}

export interface Company {
    id: string;
    name: string;
    isPlayer: boolean;
    sectorId: BusinessSectorId;
    capital: number;
    hasPremise: boolean;
    priceMultiplier: number;
    metrics: CompanyMetrics;
    attractivenessRating?: number;
    marketShare?: number;
    marketShareHistory: number[];
    revenue?: number;
    revenueHistory: number[];
    netProfit?: number;
    netProfitHistory: number[];
    customerFlow?: number;
    shares: {
        total: number;
        playerOwned: number;
        onMarket: number;
        price: number;
        priceHistory: number[];
    };
    isBankrupt: boolean;
    isIPO: boolean;
    price?: number;
    competitors?: Array<{
        id: string;
        name: string;
        capital: number;
        price: number;
        marketShare: number;
        playerOwnershipPercent?: number;
    }>;
    employees?: number;
    employeeSalaryPerDay?: number;
    bankLoan?: number;
    bankLoanDebt?: number;
    branches?: number;
    marketingBudget?: number;
    marketingDaysLeft?: number;
    analyticsLevel?: number;
    rdLevel?: number;
    insuranceActive?: boolean;
    ipoShares?: number;
    ipoMarketPrice?: number;
    franchises?: number;
    franchiseIncome?: number;
    reputation?: number;
    hostileOfferActive?: boolean;
    hostileOfferAmount?: number;
}

export interface BusinessSector {
    id: BusinessSectorId;
    name: string;
    mainFactor: string;
    markupLimit: number;
    keyDepartment: string;
    uniqueRisk: string;
    initialInvestment: number;
    companyNames: string[];
}

export interface MarketEvent {
    text: string;
    effect: number;
    type: 'all' | 'sector';
    sectorId?: BusinessSectorId;
}
// --- END NEW BUSINESS SIM TYPES ---


export interface ITProject {
  isActive: boolean;
  isFrozen: boolean;
  type: 'app' | 'website' | 'none';
  daysInDevelopment: number;
  investedAmount: number;
  bugs: number;
  // МИНИ-ИГРА КОМБО
  inMiniGame: boolean;
  miniGameBugs: number;
  miniGameScore: number;
  miniGameCombo: number;
  miniGameComboTarget: number;
  miniGameMisses: number;
  miniGameMaxCombo: number;
  // ВЫКУП
  isSoldOut: boolean;
  sellPrice: number;
  bestBugsCount: number;
  // СЛУЧАЙНЫЕ СОБЫТИЯ
  currentInvestmentOffer: { amount: number; dayOffered: number } | null;
  investmentOfferDismissed: boolean;
}

export interface VasyaGift {
    title: string;
    description: string;
    apply: (state: GameState) => Partial<GameState>;
}

// New Scheme Interfaces
export type SchemeId = 'ponzi' | 'insider_trading' | 'tax_fraud';
export type SchemeNodeId = string;

export interface SchemeNode {
    id: SchemeNodeId;
    name: string;
    skill: 'charisma' | 'intelligence' | 'dexterity' | 'money';
    apCost: number;
    description: string;
    isFinale?: boolean;
}

export interface Scheme {
    id: SchemeId;
    name: string;
    description: string;
    requiredSkill: 'intelligence' | 'charisma';
    requiredSkillLevel: number;
    nodes: SchemeNode[];
    uniqueResourceNames: Record<string, string>;
}

export interface ActiveScheme {
    schemeId: SchemeId;
    dayStarted: number;
    isActive: boolean;
    threat: number; // General risk level
    completedNodes: SchemeNodeId[];
    
    // Unique resource values
    ponzi_capital?: number;
    ponzi_panicMeter?: number;
    ponzi_payoutCycles?: number;
    ponzi_hasPaidThisWeek?: boolean;
    
    insider_windowTimer?: number;
    insider_quality?: number;
    lastBreachAttemptDay?: number;

    tax_auditRisk?: number;
    tax_launderedAmount?: number;
    tax_evidence?: number;
}


export interface GameState {
  day: number;
  actionsLeft: number;
  actionsUsedToday: number;
  dailySalary: number;
  accumulatedProfit: number;
  health: number;
  hunger: number;
  hygiene: number;
  money: number;
  motivation: number;
  inventory: StoredItem[];
  isGameOver: boolean;
  gameoverMessage: string;
  
  dexterity: Skill;
  charisma: Skill;
  intelligence: Skill;

  weather: Weather;

  policeAttention: number;
  permanentPoliceAttention: number;

  newspaperDays: number;
  hostelDays: number;
  hasJob: boolean;
  lastSalaryDay: number;
  hasPhone: boolean;
  hasPassport: boolean;
  hasKnife: boolean;
  hasGun: boolean;
  hasAK47: boolean;
  hasCar: boolean;
  hasHelicopter: boolean;
  hasRentedApartment: boolean;
  hasApartment: boolean;
  hasRentedOffice: boolean;
  hasOffice: boolean;
  hasDiploma: boolean;
  hasPersonalChef: boolean;
  hasGymMembership: boolean;
  hasFullInsurance: boolean;
  
  addictionLevel: number;
  addictionType: AddictionType;
  addictionCounter: number;
  lastAddictionUseDay: number;

  injury: InjuryType;
  injuryDaysLeft: number;

  storage: {
    money: number;
    items: StoredItem[];
  };

  jobApplication: {
    jobId: string;
    dayApplied: number;
  } | null;
  interviewCooldownUntil: number;

  name: string;
  origin: PlayerOrigin;

  activeConflict: ActiveConflict | null;

  factionRelations: FactionRelations;
  
  companions: Companion[];

  metColleague: boolean;
  vasyaEventTriggered: boolean;
  
  hasDarkBusiness: boolean;
  darkBusinessType: DarkBusinessType;
  isDarkBusinessPaused: boolean;
  darkBusinessInventory: number;
  darkBusinessCouriers: number;
  darkBusinessLastPoliceBust: number;
  darkBusinessCompetitorRisk: number;
  darkBusinessLastSaleRisk: number;
  
  itProject: ITProject;
  
  company: Company | null;
  competitors: Company[];
  portfolio: PlayerPortfolio;

  activeScheme: ActiveScheme | null;

  drugPrice: number;
  weaponPrice: number;
  taxRisk: number;

  daysWorkedOffice: number;

  inJail: boolean;
  daysInJail: number;

  loanSharkDebt: number;
  daysSinceLoanSharkPayment: number;
  bankLoanDebt: number;
  
  lastEventDay: number;
  lastConflictDay: number;
  lastMarketEventDay?: number;
  
  activeGift: VasyaGift | null;
  temporaryIncomeBoost: {
      multiplier: number;
      endDay: number;
  } | null;
  
  daysWithoutFood: number;
  deathByStarvationIn: number;

  lastStoryEventDay: number;
  
  // СЮЖЕТНАЯ СИСТЕМА
  storyAct: 'act1' | 'act2' | 'act3' | 'act4';
  vasyaRelationship: number;
  endingReached: 'none' | 'criminal' | 'legitimate' | 'rich' | 'homeless' | 'hermit' | 'sage' | 'forgotten' | 'legend';
  victoryAnnounced: boolean;  // При day >= 365
  
  // КОМБО-СИСТЕМА & ПУТИ
  lastActions: string[];
  criminalPoints: number;
  legalPoints: number;
  
  // ВРАГИ
  enemies: Enemy[];
  totalWealthLost: number;
  
  // ФРАКЦИИ
  currentAlly: 'bandits' | 'police' | 'none';
  banditsReputation: number; // -100 to 100
  policeReputation: number; // -100 to 100
  factionMissions: number;
  
  // ПАСХАЛКИ
  easterEggs: string[];
  eastereggCounter: number;
  
  // КИНЕМАТИКИ И ДОСТИЖЕНИЯ
  cinematicEvents: string[];
  achievements: {
    id: string;
    name: string;
    desc: string;
    unlocked: boolean;
    unlockedDay?: number;
  }[];
}


export interface LogEntry {
  id: string;
  day: number;
  message: string;
  type: 'system' | 'action' | 'event' | 'ai' | 'business';
}
