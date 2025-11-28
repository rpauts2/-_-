

import type { GameAction, RandomEvent, Goal, GameState, Job, ConflictEvent, ResourceSubCategory, Scheme, SchemeId, BusinessSector, BusinessSectorId, Company, CompanyMetrics, MarketEvent } from './types';

const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);

export const businessSectors: Record<BusinessSectorId, BusinessSector> = {
    retail: {
        id: 'retail',
        name: 'Розничная Торговля',
        mainFactor: 'Логистика / Объемы',
        markupLimit: 1.5,
        keyDepartment: 'Отдел Персонала / Склад',
        uniqueRisk: 'Задержки в цепи поставок (случайное снижение Выручки)',
        initialInvestment: 1000000,
        companyNames: ['Ларек у Ларисы', 'Продукты 24/7', 'Красное&Белое', 'Магнит'],
    },
    tech: {
        id: 'tech',
        name: 'Высокие Технологии',
        mainFactor: 'R&D / Скорость Инноваций',
        markupLimit: 1.6,
        keyDepartment: 'Технологический Отдел',
        uniqueRisk: 'Устаревание Продукта (случайное снижение Качества)',
        initialInvestment: 2500000,
        companyNames: ['ПодвалПродакшн', 'Яндекс.Лавка', 'Ростех', 'Сколково Стартап'],
    },
    energy: {
        id: 'energy',
        name: 'Энергетика (Сырье)',
        mainFactor: 'Мировые Цены / Добыча',
        markupLimit: 1.8,
        keyDepartment: 'Технологический Отдел',
        uniqueRisk: 'Глобальный Кризис (случайное повышение/понижение Базовой Прибыли)',
        initialInvestment: 10000000,
        companyNames: ['НефтьПром', 'ГазНаш', 'УгольИнвест', 'Северный Поток'],
    },
    utilities: {
        id: 'utilities',
        name: 'Коммунальные Услуги',
        mainFactor: 'Регулирование / Стабильность',
        markupLimit: 1.5,
        keyDepartment: 'Отдел Обслуживания',
        uniqueRisk: 'Антимонопольный Риск (Увеличенный шанс появления конкурента при ЦМ > x1.5)',
        initialInvestment: 5000000,
        companyNames: ['Водоканал', 'ГорСвет', 'Теплосеть', 'ЖКХ-Сервис'],
    }
};


export const jobs: Job[] = [
    {
        id: 'dishwasher',
        title: 'Мойщик Посуды (Ресторан "Уют")',
        salary: 45,
        requirements: (state) => state.hygiene > 70 && state.dexterity.level >= 2,
        reqsText: "Гигиена > 70, Ловкость >= 2"
    },
    {
        id: 'nightguard',
        title: 'Ночной Сторож (Стройка)',
        salary: 55,
        requirements: (state) => state.health > 85 && state.dexterity.level >= 3,
        reqsText: "Здоровье > 85, Ловкость >= 3"
    },
    {
        id: 'clerk',
        title: 'Клерк (Офисный центр "City Plaza")',
        salary: 70,
        requirements: (state) => !!state.intelligence && state.hasPassport && (state.hasRentedApartment || state.hasApartment) && state.charisma.level >= 5 && state.motivation >= 70 && !!state.hasDiploma,
        reqsText: "Паспорт, Аренда, Харизма >= 5, Психика >= 70, Диплом"
    },
];

export const schemes: Record<SchemeId, Scheme> = {
    ponzi: {
        id: 'ponzi',
        name: 'Финансовая Пирамида',
        description: 'Управлять циклами привлечения Новых Денег и Утечки Информации, чтобы не допустить паники. Требует Харизмы (привлечение) и Интеллекта (планирование).',
        requiredSkill: 'charisma',
        requiredSkillLevel: 10,
        uniqueResourceNames: {
            capital: 'Капитал Пирамиды',
            panic: 'Паника Инвесторов'
        },
        nodes: [
            { id: 'ponzi_1_launch', name: 'Запуск Рекламы', skill: 'charisma', apCost: 2, description: 'Разместить объявления, обещающие золотые горы. Привлекает внимание и стартовый капитал.' },
            { id: 'ponzi_2_payout', name: 'Цикл Выплат', skill: 'money', apCost: 1, description: 'Выплатить проценты старым инвесторам, чтобы поддержать доверие. Обязательно раз в неделю.' },
            { id: 'ponzi_3_attract', name: 'Привлечь VIP-Клиента', skill: 'charisma', apCost: 1, description: 'Убедить состоятельного клиента вложиться. Значительно увеличивает капитал пирамиды.' },
            { id: 'ponzi_4_obfuscate', name: 'Запутать Следы', skill: 'intelligence', apCost: 2, description: 'Создать сложные финансовые отчеты, чтобы скрыть структуру пирамиды от регуляторов. Шанс успеха зависит от Интеллекта.' },
            { id: 'ponzi_5_rumors', name: 'Распространить Слухи', skill: 'charisma', apCost: 1, description: 'Создать ложный ажиотаж о грядущем "слиянии", чтобы успокоить инвесторов. Шанс успеха зависит от Харизмы.' },
            { id: 'ponzi_finale', name: 'Резкий Выход', skill: 'dexterity', apCost: 3, description: 'Забрать накопленный капитал и исчезнуть. Шанс успеха зависит от Ловкости и уровня Паники.', isFinale: true },
        ]
    },
    insider_trading: {
        id: 'insider_trading',
        name: 'Инсайдерская Торговля',
        description: 'Головоломка о времени и точности. У вас есть короткое окно, чтобы собрать информацию из трех источников и конвертировать ее в сделку.',
        requiredSkill: 'intelligence',
        requiredSkillLevel: 10,
        uniqueResourceNames: {
            timer: 'Окно Возможности',
            quality: 'Качество Инсайда',
        },
        nodes: [
            { id: 'insider_1_source', name: 'Найти Исходник', skill: 'charisma', apCost: 2, description: 'Найти и подкупить сотрудника компании, обладающего ценной информацией. Открывает окно возможности.' },
            { id: 'insider_2_breach', name: 'Взломать Систему', skill: 'intelligence', apCost: 2, description: 'Получить цифровое подтверждение инсайда из корпоративной сети. Качество зависит от успеха мини-игры.' },
            { id: 'insider_3_intercept', name: 'Перехватить Связь', skill: 'dexterity', apCost: 1, description: 'Прослушать телефонный разговор, чтобы подтвердить намерения руководства.' },
            { id: 'insider_4_synthesis', name: 'Синтез Информации', skill: 'intelligence', apCost: 3, description: 'Проанализировать данные из всех трех источников, чтобы сформировать точный прогноз.' },
            { id: 'insider_5_prepare', name: 'Подготовка Вывода Средств', skill: 'intelligence', apCost: 1, description: 'Последний этап, снижающий Критичность.' },
            { id: 'insider_finale', name: 'Исполнение Сделки', skill: 'intelligence', apCost: 0, description: 'Использовать полученную информацию для совершения сделки на бирже. Прибыль зависит от Качества Инсайда.', isFinale: true },
        ]
    },
    tax_fraud: {
        id: 'tax_fraud',
        name: 'Налоговое Мошенничество',
        description: 'Постройте сложную сеть из подставных компаний для отмывания крупных сумм, избегая налогового аудита.',
        requiredSkill: 'intelligence',
        requiredSkillLevel: 10,
        uniqueResourceNames: {
            auditRisk: 'Риск Аудита',
            evidence: 'Уровень Улик',
            laundered: 'Отмыто Средств',
        },
        nodes: [
             { id: 'tax_1_shell', name: 'Создать Подставные Компании', skill: 'intelligence', apCost: 3, description: 'Подготовить новые юридические лица для следующего перевода. Сбрасывает Улики до 0.' },
             { id: 'tax_2_transfer', name: 'Перевод Средств ($2,000,000)', skill: 'intelligence', apCost: 1, description: 'Провести транзакцию через вашу сеть. Успех мини-игры определяет ваш доход. Создает улики.' },
             { id: 'tax_3_forge', name: 'Подделать Документы', skill: 'intelligence', apCost: 2, description: 'Уничтожить улики, пройдя мини-игру "Идеальная Подделка".' },
             { id: 'tax_4_bribe', name: 'Откупиться от Инспектора', skill: 'charisma', apCost: 1, description: 'Дать взятку в $50,000 налоговому инспектору, чтобы резко снизить риск аудита.' },
             { id: 'tax_finale', name: 'Завершить Аферу', skill: 'intelligence', apCost: 0, description: 'Завершить аферу и забрать отмытые деньги. Можно сделать в любой момент.', isFinale: true },
        ]
    }
};

export const conflictEvents: ConflictEvent[] = [
    {
        id: 'gang_attack',
        name: 'ОПАСНОСТЬ!',
        description: 'На вас напали два члена Банды из-за того, что вы зашли на их территорию! Они требуют $20.',
        opponents: { name: 'Члены банды', count: 2 },
        choices: [
            {
                id: 'fight',
                text: 'Сражаться',
                requirements: (state) => state.health > 50,
                reqsText: 'Здоровье > 50',
                execute: (state) => {
                    const motivationPenalty = state.motivation < 30 ? -0.1 : 0;
                    const weaponBonus = state.hasAK47 ? 1.0 : state.hasGun ? 0.4 : (state.hasKnife ? 0.2 : 0);
                    const successChance = 0.2 + (state.dexterity.level * 0.1) * (state.injury === 'broken_arm' ? 0.5 : 1) + motivationPenalty + weaponBonus;
                    if (Math.random() < successChance) {
                        let log = `Благодаря вашему оружию и ловкости вам удалось отбиться! Они отступили, но вы получили пару ушибов. (-10 Отношения с Бандой, +10 Ловкость XP)`;
                        let newState: Partial<GameState> = { 
                            health: clamp(state.health - (state.hasGun ? 0 : 15), 0, 100),
                            factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 10 }
                        };
                        if (state.hasAK47) {
                            log = "Вы достали АК-47. Бандиты в ужасе разбежались, но стрельба привлекла полицию. Вы арестованы.";
                            newState = { ...newState, inJail: true, daysInJail: 15, policeAttention: 100 };
                        }
                        return {
                            newState,
                            log,
                            xp: { skill: 'dexterity', amount: 10 }
                        };
                    } else {
                        const moneyTaken = state.money;
                        const injuryChance = 0.3;
                        let injury: GameState['injury'] = 'none';
                        let injuryDaysLeft = 0;
                        if (Math.random() < injuryChance) {
                            injury = 'broken_arm';
                            injuryDaysLeft = 7;
                        }
                        return {
                            newState: { 
                                health: clamp(state.health - 40, 0, 100), 
                                money: 0, 
                                loanSharkDebt: (state.loanSharkDebt ?? 0) - moneyTaken > 0 ? (state.loanSharkDebt ?? 0) - moneyTaken : 0,
                                motivation: clamp(state.motivation - 20, 0, 100),
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 25 },
                                injury,
                                injuryDaysLeft
                            },
                            log: `Вы не рассчитали силы. Вас избили и забрали все деньги. (-25 Отношения с Бандой) Долг уменьшен на $${moneyTaken.toFixed(2)}.${injury === 'broken_arm' ? ' Вам сломали руку!' : ''}`,
                        };
                    }
                }
            },
            {
                id: 'run',
                text: 'Бежать',
                requirements: () => true,
                reqsText: '',
                execute: (state) => {
                    const transportBonus = state.hasCar || state.hasHelicopter ? 0.5 : 0;
                    const successChance = 0.4 + (state.dexterity.level * 0.05) * (state.injury === 'broken_arm' ? 0.5 : 1) + transportBonus;
                    if (Math.random() < successChance) {
                        return {
                            newState: { hunger: clamp(state.hunger - 10, 0, 100) },
                            log: `Вы смогли убежать${state.hasCar ? ' на своей машине' : ''}, но сильно устали и проголодались.`,
                        };
                    } else {
                        const moneyTaken = state.money;
                         return {
                            newState: { 
                                health: clamp(state.health - 40, 0, 100), 
                                money: 0, 
                                loanSharkDebt: (state.loanSharkDebt ?? 0) - moneyTaken > 0 ? (state.loanSharkDebt ?? 0) - moneyTaken : 0,
                                motivation: clamp(state.motivation - 20, 0, 100),
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 25 }
                            },
                            log: `Попытка побега провалилась. Вас догнали, избили и забрали все деньги. (-25 Отношения с Бандой) Долг уменьшен на $${moneyTaken.toFixed(2)}.`,
                        };
                    }
                }
            },
            {
                id: 'pay',
                text: 'Отдать деньги',
                requirements: (state) => state.money >= 20,
                reqsText: '$20',
                execute: (state) => ({
                    newState: { 
                        money: state.money - 20, 
                        motivation: clamp(state.motivation + 5, 0, 100),
                        factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits + 5 }
                    },
                    log: 'Вы отдали $20. Вас оставили в покое. Вы чувствуете облегчение, но кошелек опустел. (+5 Отношения с Бандой)',
                })
            },
            {
                id: 'talk',
                text: 'Попытаться договориться',
                requirements: (state) => state.charisma.level >= 4,
                reqsText: 'Харизма 4+',
                execute: (state) => {
                    const motivationPenalty = state.motivation < 30 ? -0.2 : 0;
                    const successChance = 0.1 + ((state.charisma.level - 3) * 0.15) + motivationPenalty; 
                     if (Math.random() < successChance) {
                        return {
                            newState: { 
                                money: state.money - 5, 
                                motivation: clamp(state.motivation + 5, 0, 100),
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits + 10 }
                            },
                            log: 'Вам удалось их заговорить и сторговаться до $5. (+10 Отношения с Бандой, +15 Харизма XP)',
                            xp: { skill: 'charisma', amount: 15 }
                        };
                    } else {
                        const moneyTaken = state.money;
                        return {
                            newState: { 
                                health: clamp(state.health - 40, 0, 100), 
                                money: 0, 
                                loanSharkDebt: (state.loanSharkDebt ?? 0) - moneyTaken > 0 ? (state.loanSharkDebt ?? 0) - moneyTaken : 0,
                                motivation: clamp(state.motivation - 20, 0, 100),
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 25 }
                            },
                            log: `Ваши слова их только разозлили. Вас избили и забрали все деньги. (-25 Отношения с Бандой) Долг уменьшен на $${moneyTaken.toFixed(2)}.`,
                        };
                    }
                }
            },
        ]
    },
    {
        id: 'courier_arrest',
        name: 'АРЕСТ!',
        description: 'Полиция остановила вас во время доставки нелегального товара. У вас есть выбор...',
        opponents: { name: 'Полицейский патруль', count: 2 },
        choices: [
            {
                id: 'pay',
                text: 'Дать взятку',
                requirements: (state) => state.money >= 10000,
                reqsText: '$10,000',
                execute: (state) => ({
                    newState: {
                        money: state.money - 10000,
                        factionRelations: { ...state.factionRelations, police: state.factionRelations.police - 50 },
                        motivation: clamp(state.motivation - 30, 0, 100)
                    },
                    log: 'Вы отдали огромную взятку. Вас отпустили, но кошелек пуст, а на душе тяжело. (-50 Репутации с полицией)',
                })
            },
            {
                id: 'run',
                text: 'Отправиться в тюрьму',
                requirements: () => true,
                reqsText: '',
                execute: (state) => ({
                    newState: {
                        inJail: true,
                        daysInJail: 10,
                        money: state.money > 1000 ? state.money - 1000 : 0,
                        darkBusinessInventory: 0,
                        darkBusinessCouriers: 0,
                        factionRelations: { ...state.factionRelations, police: state.factionRelations.police - 100 },
                    },
                    log: 'Вы арестованы. Ваш бизнес раскрыт, вы отправляетесь в тюрьму на 10 дней и платите штраф $1000. (-100 Репутации с полицией)',
                })
            }
        ]
    },
    {
        id: 'debt_collection',
        name: 'ВЗЫСКАНИЕ ДОЛГА',
        description: 'Вас находит человек ростовщика. "Время платить по счетам," - говорит он, поигрывая кастетом.',
        opponents: { name: 'Коллектор', count: 1 },
        choices: [
             {
                id: 'pay',
                text: 'Заплатить долг',
                requirements: (state) => state.money >= (state.loanSharkDebt ?? 0),
                reqsText: 'Отдать всю сумму',
                execute: (state) => ({
                    newState: {
                        money: state.money - (state.loanSharkDebt ?? 0),
                        loanSharkDebt: 0,
                        daysSinceLoanSharkPayment: 0,
                        factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits + 5 },
                    },
                    log: 'Вы отдали весь долг. Коллектор ушел, оставив вас в покое... на время. (+5 Отношения с Бандой)',
                })
            },
            {
                id: 'talk',
                text: 'Попросить отсрочку',
                requirements: (state) => state.charisma.level >= 5,
                reqsText: 'Харизма 5+',
                execute: (state) => {
                     const successChance = 0.2 + ((state.charisma.level - 5) * 0.1);
                     if (Math.random() < successChance) {
                        return {
                            newState: { 
                                daysSinceLoanSharkPayment: -2,
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits + 10 }
                            },
                            log: 'Вам удалось убедить коллектора дать вам еще пару дней. (+10 Отношения с Бандой, +20 Харизма XP)',
                            xp: { skill: 'charisma', amount: 20 }
                        };
                    } else {
                       const moneyTaken = state.money;
                       return {
                            newState: { 
                                health: clamp(state.health - 50, 0, 100), 
                                money: 0, 
                                loanSharkDebt: (state.loanSharkDebt ?? 0) - moneyTaken > 0 ? (state.loanSharkDebt ?? 0) - moneyTaken : 0,
                                daysSinceLoanSharkPayment: 0,
                                motivation: clamp(state.motivation - 30, 0, 100),
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 15 }
                            },
                            log: `Ваши уговоры не сработали. Вас жестоко избили, забрав все деньги ($${moneyTaken.toFixed(2)}) в счет долга, но вы все еще должны. (-15 Отношения с Бандой)`,
                        };
                    }
                }
            },
            {
                id: 'bluff',
                text: 'Пригрозить полицией',
                requirements: (state) => (state.intelligence?.level ?? 0) >= 4,
                reqsText: 'Интеллект 4+',
                execute: (state) => {
                     const successChance = 0.15 + (((state.intelligence?.level ?? 0) - 4) * 0.05) + (state.factionRelations.police / 200);
                     if (Math.random() < successChance) {
                        return {
                            newState: { 
                                loanSharkDebt: 0,
                                daysSinceLoanSharkPayment: 0,
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 50 }
                            },
                            log: 'Ваш блеф сработал! Коллектор, опасаясь проблем, списал долг и скрылся. Вы стали его личным врагом. (-50 Отношения с Бандой, +30 Интеллект XP)',
                            xp: { skill: 'intelligence', amount: 30 }
                        };
                    } else {
                        const moneyTaken = state.money;
                       return {
                            newState: { 
                                health: clamp(state.health - 60, 0, 100), 
                                money: 0,
                                loanSharkDebt: (state.loanSharkDebt ?? 0) - moneyTaken > 0 ? (state.loanSharkDebt ?? 0) - moneyTaken : 0,
                                daysSinceLoanSharkPayment: 0,
                                motivation: clamp(state.motivation - 40, 0, 100),
                                factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits - 20 }
                            },
                            log: `"Полиция? Ты серьезно?" Вас избили с особой жестокостью, забрав все деньги ($${moneyTaken.toFixed(2)}), но вы все еще должны. (-20 Отношения с Бандой)`,
                        };
                    }
                }
            }
        ]
    },
    {
        id: 'server_heist',
        name: 'Рейд на Серверную',
        description: 'Ваш коллега предлагает ограбить серверную конкурирующей фирмы. Это очень рискованно, но может принести огромную прибыль.',
        opponents: { name: 'Охрана', count: 3 },
        choices: [
            {
                id: 'fight',
                text: 'Прорываться с боем',
                requirements: (state) => state.health > 80 && (state.hasGun || state.hasAK47),
                reqsText: 'Здоровье > 80, Оружие',
                execute: (state) => {
                    const weaponBonus = state.hasAK47 ? 0.3 : (state.hasGun ? 0.15 : 0);
                    const successChance = 0.1 + (state.dexterity.level * 0.05) + weaponBonus;
                    if (Math.random() < successChance) {
                        return {
                            newState: { money: state.money + 50000, health: clamp(state.health - 30, 0, 100) },
                            log: 'Вы с боем прорвались через охрану и получили доступ к данным. Продажа информации принесла вам $50,000!',
                        };
                    } else {
                        return {
                            newState: { health: 0, motivation: 0 },
                            log: 'Охрана оказалась сильнее. Вас поймали и сдали полиции. Ваша история на этом закончена.',
                        };
                    }
                }
            },
            {
                id: 'bluff',
                text: 'Подкупить/Обмануть охрану',
                requirements: (state) => state.charisma.level >= 8 && state.money >= 5000,
                reqsText: 'Харизма 8+, $5000',
                execute: (state) => {
                    const successChance = 0.2 + ((state.charisma.level - 8) * 0.1);
                    if (Math.random() < successChance) {
                        return {
                            newState: { money: state.money - 5000 + 50000 },
                            log: 'Вам удалось убедить охрану "отвернуться" за $5000. Продажа данных принесла вам $50,000. Чистая прибыль: $45,000.',
                            xp: { skill: 'charisma', amount: 50 }
                        };
                    } else {
                         return {
                            newState: { money: state.money - 5000, health: clamp(state.health - 20, 0, 100) },
                            log: 'Ваш блеф не сработал. Охрана забрала деньги и вызвала подкрепление. Вам едва удалось сбежать.',
                        };
                    }
                }
            },
            {
                id: 'run',
                text: 'Отказаться от дела',
                requirements: () => true,
                reqsText: '',
                execute: (state) => {
                    return {
                        newState: {},
                        log: 'Вы решили, что риск слишком велик, и отказались от предложения.',
                    };
                }
            },
        ]
    }
];

export const randomEvents: RandomEvent[] = [
    {
        id: 'found_wallet',
        name: 'Найдена сумка',
        description: 'Вы нашли на скамейке забытую кем-то сумку. Внутри $50 и паспорт на имя Ивана Иванова.',
        optionA: {
            text: 'Забрать деньги, выбросить паспорт.',
            execute: (state: GameState) => ({ newState: { money: state.money + 50 }, log: 'Вы забрали деньги. Паспорт полетел в урну.' }),
        },
        optionB: {
            text: 'Попытаться найти владельца и вернуть.',
            execute: (state: GameState) => {
                if (Math.random() < 0.5) {
                    return { newState: { money: state.money + 100, motivation: clamp(state.motivation + 20, 0, 100) }, log: 'Вы нашли Ивана. В благодарность он дал вам $100!' };
                } else {
                    return { newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: 'Вы потратили полдня, но так и не нашли владельца. Добрый поступок остался незамеченным.' };
                }
            },
        },
    },
    {
        id: 'stray_dog',
        name: 'Бездомная собака',
        description: 'К вам подбегает тощая бездомная собака и жалобно скулит, глядя на вас.',
        optionA: {
            text: 'Поделиться последней едой.',
            execute: (state: GameState) => {
                const groceries = state.inventory.find(i => i.id === 'groceries');
                if (groceries && groceries.quantity > 0) {
                     const newInventory = state.inventory.map(i => i.id === 'groceries' ? {...i, quantity: i.quantity - 1} : i).filter(i => i.quantity > 0);
                    return { newState: { motivation: clamp(state.motivation + 15, 0, 100), inventory: newInventory }, log: 'Собака с жадностью съела вашу еду и благодарно вильнула хвостом. Вы чувствуете себя лучше.' };
                }
                return { newState: { hunger: clamp(state.hunger - 10, 0, 100), motivation: clamp(state.motivation + 5, 0, 100) }, log: 'Вы отдали собаке остатки своей еды. Она благодарно вильнула хвостом.' };
            },
        },
        optionB: {
            text: 'Прогнать собаку.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: 'Вы прогнали собаку. Она испуганно отбежала, и вам стало немного совестно.' }),
        },
    },
    {
        id: 'police_patrol',
        name: 'Полицейский патруль',
        description: 'Вас замечает полицейский патруль. "Гражданин, предъявите документы!"',
        optionA: {
            text: 'Показать паспорт.',
            execute: (state: GameState) => {
                if (state.hasPassport) {
                    return { newState: { policeAttention: 0 }, log: 'Вы показали паспорт. Полиция теряет к вам интерес.' };
                }
                return { newState: { policeAttention: clamp(state.policeAttention + 3, 0, 10) }, log: 'У вас нет паспорта. Полицейские записывают ваши данные и отпускают.' };
            },
        },
        optionB: {
            text: 'Попытаться убежать.',
            execute: (state: GameState) => {
                if (Math.random() < 0.3 + (state.dexterity.level * 0.05)) {
                    return { newState: { hunger: clamp(state.hunger - 5, 0, 100) }, log: 'Вам удалось скрыться в переулках.' };
                } else {
                    return { newState: { health: clamp(state.health - 5, 0, 100), policeAttention: clamp(state.policeAttention + 5, 0, 10) }, log: 'Вас догнали, немного помяли и взяли на заметку.' };
                }
            },
        },
    },
     {
        id: 'charity_giveaway',
        name: 'Раздача еды',
        description: 'Благотворительная организация раздает горячую еду для бездомных.',
        optionA: {
            text: 'Взять порцию.',
            execute: (state: GameState) => ({ newState: { hunger: 100, motivation: clamp(state.motivation + 5, 0, 100) }, log: 'Вы получили горячий суп и хлеб. Это было очень кстати.' }),
        },
        optionB: {
            text: 'Пройти мимо с гордым видом.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: 'Ваша гордость не позволяет вам просить о помощи. Желудок с этим не согласен.' }),
        },
    },
    {
        id: 'lottery_ticket',
        name: 'Лотерейный билет',
        description: 'На земле валяется кем-то оброненный лотерейный билет.',
        optionA: {
            text: 'Поднять и проверить.',
            execute: (state: GameState) => {
                const rand = Math.random();
                if (rand < 0.01) {
                    return { newState: { money: state.money + 1000 }, log: 'ДЖЕКПОТ! Вы выиграли $1000!' };
                } else if (rand < 0.1) {
                    return { newState: { money: state.money + 20 }, log: 'Вы выиграли $20! Неплохо.' };
                }
                return { newState: {}, log: 'Билет невыигрышный. Ну и ладно.' };
            },
        },
        optionB: {
            text: 'Не обращать внимания.',
            execute: (state: GameState) => ({ newState: {}, log: 'Вы прошли мимо. Может, это был ваш счастливый билет?' }),
        },
    },
    {
        id: 'loan_shark_offer',
        name: '"Быстрые деньги"',
        description: 'К вам подходит подозрительный тип. "Нужны деньги? Могу одолжить под небольшой процент. 10% в день. Возьмешь $100?"',
        optionA: {
            text: 'Согласиться.',
            execute: (state: GameState) => ({ newState: { money: state.money + 100, loanSharkDebt: 100 }, log: 'Вы взяли $100. Долг начал тикать. Надеюсь, вы знаете, что делаете.' }),
        },
        optionB: {
            text: 'Отказаться.',
            execute: (state: GameState) => ({ newState: {}, log: 'Вы отказались. Возможно, это было мудрое решение.' }),
        },
    },
    {
        id: 'meet_vasya',
        name: 'Знакомство',
        description: 'Вы встречаете местного бездомного по имени Васек. Он выглядит дружелюбно и просит поесть.',
        optionA: {
            text: 'Купить ему еды ($3).',
            execute: (state: GameState) => {
                if (state.money >= 3) {
                     const newCompanions = state.companions.map(c => c.id === 'vasya' ? {...c, isRecruited: true, fedCount: 1 } : c);
                     return { newState: { money: state.money - 3, companions: newCompanions }, log: 'Вы купили Ваську шаурму. Он очень благодарен. Теперь вы можете общаться с ним.' };
                }
                return { newState: {}, log: 'У вас не хватило денег, чтобы купить ему еды.' };
            },
        },
        optionB: {
            text: 'Проигнорировать.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 2, 0, 100) }, log: 'Вы прошли мимо. Васек грустно посмотрел вам вслед.' }),
        },
    },
    {
        id: 'hunger_loan',
        name: 'Муки Голода',
        description: 'Ваш желудок сводит от голода. Вы готовы на все ради куска хлеба. Рядом вы видите ларек с "быстрыми займами".',
        optionA: {
            text: 'Взять микрозайм в $50.',
            execute: (state: GameState) => ({ newState: { money: state.money + 50, loanSharkDebt: 50 }, log: 'Вы взяли $50 на еду. Долг начал капать.' }),
        },
        optionB: {
            text: 'Попробовать перетерпеть.',
            execute: (state: GameState) => ({ newState: { health: clamp(state.health - 15, 0, 100) }, log: 'Вы решили перетерпеть. Голод наносит урон вашему здоровью.' }),
        },
    },
    {
        id: 'street_trader',
        name: '🌑 Встреча с Уличным Торговцем',
        description: 'На темной улице к вам подходит подозрительный тип. "Эй, друже! Я знаю парня, который ищет надежного партнера. Есть предложение - торговля по-крупному. Процентов 50-50. Интересно?" Это вход в теневой бизнес.',
        optionA: {
            text: 'Согласиться на встречу.',
            execute: (state: GameState) => ({
                newState: { 
                    hasDarkBusiness: true, 
                    motivation: clamp(state.motivation - 5, 0, 100),
                    factionRelations: { ...state.factionRelations, bandits: state.factionRelations.bandits + 10 }
                },
                log: '🌑 Вы встретились с опасным миром теневого бизнеса! Теперь вы можете торговать наркотиками и оружием. Ваши отношения с бандами улучшились. ⚠️ ТЕНЕВОЙ БИЗНЕС РАЗБЛОКИРОВАН!'
            }),
        },
        optionB: {
            text: 'Отказаться и уйти.',
            execute: (state: GameState) => ({
                newState: { motivation: clamp(state.motivation + 5, 0, 100) },
                log: 'Вы отказались от предложения и убежали. Лучше не связываться с опасными людьми.'
            }),
        },
    },
    {
        id: 'found_cash',
        name: 'Находка на дороге',
        description: 'На середине дороги валяется кошелёк с деньгами. Никого рядом нет.',
        optionA: {
            text: 'Взять всё и уйти быстро.',
            execute: (state: GameState) => ({ newState: { money: state.money + 75 }, log: '💰 Вы нашли $75! Удача улыбнулась вам.' }),
        },
        optionB: {
            text: 'Оставить попытку найти хозяина.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 3, 0, 100) }, log: 'Вы прошли мимо, но совесть вас грызёт.' }),
        },
    },
    {
        id: 'drunk_millionaire',
        name: 'Пьяный миллионер',
        description: 'Вы встречаете очень пьяного богатого человека. Он предлагает вам деньги за "интересный разговор".',
        optionA: {
            text: 'Развлечь его ($20-50).',
            execute: (state: GameState) => { const amount = 20 + Math.floor(Math.random() * 30); return { newState: { money: state.money + amount }, log: `💵 Вы заработали $${amount} на занятном разговоре!` }; },
        },
        optionB: {
            text: 'Избежать опасного знакомства.',
            execute: (state: GameState) => ({ newState: {}, log: 'Вы прошли мимо. Может и к лучшему.' }),
        },
    },
    {
        id: 'job_interview_offer',
        name: 'Внезапное предложение работы',
        description: 'Вас замечает проходящий бизнесмен. "Эй, ты выглядишь бодрым! Нужен парень на временную работу. Платим $30 за день."',
        optionA: {
            text: 'Согласиться и пойти работать.',
            execute: (state: GameState) => ({ newState: { money: state.money + 30, motivation: clamp(state.motivation + 10, 0, 100) }, log: '💼 Вы заработали $30 за день! Отличное начало!' }),
        },
        optionB: {
            text: 'Отказаться и продолжить бродить.',
            execute: (state: GameState) => ({ newState: {}, log: 'Вы отказались. Может быть, что-то лучше найдётся.' }),
        },
    },
    {
        id: 'hospital_injury',
        name: 'Несчастный случай',
        description: 'Вас сбила машина! Вас положили в больницу. Счастливо, что вы живы.',
        optionA: {
            text: 'Остаться и вылечиться ($50).',
            execute: (state: GameState) => { if (state.money >= 50) return { newState: { money: state.money - 50, health: 100 }, log: '🏥 Вы вылечились, но потратили $50.' }; return { newState: { health: 70 }, log: '🏥 Врачи помогли вам бесплатно, но вы ранены.' }; },
        },
        optionB: {
            text: 'Сбежать из больницы.',
            execute: (state: GameState) => ({ newState: { health: 50, motivation: clamp(state.motivation - 10, 0, 100) }, log: '🏃 Вы сбежали, но ранены. Это была плохая идея.' }),
        },
    },
    {
        id: 'mentor_appears',
        name: 'Появился Наставник',
        description: 'Опытный старик замечает вас. "Слушай, парень, я вижу в тебе потенциал. Хочу научить тебя кое-чему полезному."',
        optionA: {
            text: 'Согласиться учиться (+1 Интеллект).',
            execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, level: Math.min(10, state.intelligence.level + 1) }, motivation: clamp(state.motivation + 15, 0, 100) }, log: '📚 Вы нашли наставника! +1 уровень Интеллекта!' }),
        },
        optionB: {
            text: 'Отказаться невежливо.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: 'Старик разочарованно уходит. Может быть, это была ошибка.' }),
        },
    },
    {
        id: 'lucky_day',
        name: 'Удачный День',
        description: 'Сегодня вам просто везёт! Всё получается легче и быстрее обычного.',
        optionA: {
            text: 'Работать больше ($100 бонус).',
            execute: (state: GameState) => ({ newState: { money: state.money + 100 }, log: '🍀 Удача помогла вам заработать дополнительно $100!' }),
        },
        optionB: {
            text: 'Отдохнуть и насладиться удачей.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '😌 Вы отдохнули и почувствовали себя намного лучше.' }),
        },
    },
    {
        id: 'rival_encounter',
        name: 'Встреча с Конкурентом',
        description: 'Вы видите человека, который явно не любит людей, как вы. Он смотрит на вас вызывающе.',
        optionA: {
            text: 'Вызвать на конфликт.',
            execute: (state: GameState) => {
                const win = Math.random() < 0.4 + (state.dexterity.level * 0.05);
                if (win) {
                    return { newState: { money: state.money + 20, motivation: clamp(state.motivation + 10, 0, 100) }, log: '⚔️ Вы победили! Заработали $20.' };
                } else {
                    return { newState: { health: clamp(state.health - 20, 0, 100) }, log: '⚔️ Вы проиграли драку. Больно.' };
                }
            },
        },
        optionB: {
            text: 'Избежать конфронтации.',
            execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 2, 0, 100) }, log: 'Вы избежали драки. Честь спасена.' }),
        },
    }
];

export const goals: Goal[] = [
    {
        id: 'get_job',
        title: 'Найти постоянную работу',
        description: 'Устроиться на любую официальную работу, чтобы иметь стабильный доход.',
        isAchieved: (state) => state.hasJob,
        getProgress: (state) => ({
            value: state.hasJob ? 1 : 0,
            max: 1,
            text: state.hasJob ? 'Выполнено' : 'Не выполнено',
        }),
    },
    {
        id: 'rent_apartment',
        title: 'Снять жилье',
        description: 'Арендовать комнату, чтобы больше не ночевать на улице.',
        isAchieved: (state) => state.hasRentedApartment || state.hasApartment,
        getProgress: (state) => ({
            value: state.hasRentedApartment || state.hasApartment ? 1 : 0,
            max: 1,
            text: (state.hasRentedApartment || state.hasApartment) ? 'Выполнено' : 'Не выполнено',
        }),
    },
    {
        id: 'buy_apartment',
        title: 'Купить собственную квартиру',
        description: 'Накопить $30,000 и купить собственное жилье.',
        isAchieved: (state) => state.hasApartment,
        getProgress: (state) => ({
            value: state.money,
            max: 30000,
            text: `$${Math.floor(state.money)} / $30,000`,
        }),
    },
    {
        id: 'clear_debts',
        title: 'Избавиться от долгов',
        description: 'Полностью погасить все долги перед ростовщиками и банками.',
        isAchieved: (state) => state.loanSharkDebt <= 0 && state.bankLoanDebt <= 0,
        getProgress: (state) => {
            const totalDebt = state.loanSharkDebt + state.bankLoanDebt;
            return {
                value: totalDebt > 0 ? 0 : 1,
                max: 1,
                text: totalDebt > 0 ? `Осталось: $${totalDebt.toFixed(2)}` : 'Выполнено',
            }
        },
    },
    {
        id: 'become_millionaire',
        title: 'Стать миллионером',
        description: 'Накопить на банковском счету и в хранилище $1,000,000.',
        isAchieved: (state) => (state.money + state.storage.money) >= 1000000,
        getProgress: (state) => ({
            value: state.money + state.storage.money,
            max: 1000000,
            text: `$${Math.floor(state.money + state.storage.money)} / $1,000,000`,
        }),
    },
];

export const actions: GameAction[] = [
    // Resource Actions
    {
        id: 'collect_bottles',
        name: 'Собирать бутылки',
        description: 'Самый простой, но и самый низкооплачиваемый способ заработка.',
        category: 'resource',
        subCategory: 'survival',
        cost: 0,
        requirementsMet: () => true,
        execute: (state: GameState) => {
            const earnings = Math.floor(Math.random() * 5) + 1;
            const boost = state.temporaryIncomeBoost;
            const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
            return {
                newState: {
                    money: state.money + finalEarnings,
                    hunger: clamp(state.hunger - 5, 0, 100),
                    hygiene: clamp(state.hygiene - 10, 0, 100),
                },
                log: `Вы собрали бутылок на $${finalEarnings.toFixed(2)}.`,
            };
        },
    },
    {
        id: 'begging',
        name: 'Попрошайничать',
        description: 'Просить милостыню у прохожих. Результат зависит от вашей Харизмы и внешнего вида.',
        category: 'resource',
        subCategory: 'survival',
        cost: 0,
        requirementsMet: () => true,
        execute: (state: GameState) => {
            const hygieneFactor = state.hygiene > 50 ? 1.5 : state.hygiene > 20 ? 1.0 : 0.5;
            const charismaBonus = (state.charisma.level - 1) * 2;
            const earnings = Math.floor((Math.random() * 10 + charismaBonus) * hygieneFactor);
            const boost = state.temporaryIncomeBoost;
            const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
            return {
                newState: {
                    money: state.money + finalEarnings,
                    hunger: clamp(state.hunger - 5, 0, 100),
                    hygiene: clamp(state.hygiene - 5, 0, 100),
                    motivation: clamp(state.motivation - (finalEarnings > 0 ? 2 : 10), 0, 100),
                },
                log: finalEarnings > 0 ? `Вам подали $${finalEarnings.toFixed(2)}.` : 'Сегодня никто ничего не подал.',
            };
        },
    },
    {
        id: 'random_work',
        name: 'Случайная подработка',
        description: 'Найти разовую работу на день. Например, разгрузить фуру или раздать листовки.',
        category: 'resource',
        subCategory: 'survival',
        cost: 0,
        requirementsMet: (state) => state.health > 40 && state.hunger > 20,
        execute: (state: GameState) => {
            const earnings = Math.floor(Math.random() * 21) + 15;
            const boost = state.temporaryIncomeBoost;
            const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
            return {
                newState: {
                    money: state.money + finalEarnings,
                    health: clamp(state.health - 10, 0, 100),
                    hunger: clamp(state.hunger - 15, 0, 100),
                    hygiene: clamp(state.hygiene - 15, 0, 100),
                },
                log: `Вы подработали и получили $${finalEarnings.toFixed(2)}.`,
            };
        },
    },
    {
        id: 'explore_ruins',
        name: 'Обследовать заброшки',
        description: 'Искать металлолом и другие ценные вещи в заброшенных зданиях.',
        category: 'resource',
        subCategory: 'survival',
        cost: 0,
        requirementsMet: (state) => state.dexterity.level >= 3,
        execute: (state: GameState) => {
            const vasyaBonus = state.companions.find(c => c.id === 'vasya' && c.permanentBonus) ? 1.5 : 1;
            if (Math.random() < (0.15 - state.dexterity.level * 0.01) / vasyaBonus) {
                 return { newState: { health: clamp(state.health - 25, 0, 100) }, log: 'Вы упали с прогнившей лестницы и сильно ушиблись.' };
            }
            const earnings = Math.floor((Math.random() * 35 + 15) * vasyaBonus);
            const boost = state.temporaryIncomeBoost;
            const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
            return {
                newState: {
                    money: state.money + finalEarnings,
                    hunger: clamp(state.hunger - 10, 0, 100),
                    hygiene: clamp(state.hygiene - 20, 0, 100),
                },
                log: `Вы нашли ценного хлама на $${finalEarnings.toFixed(2)}.`,
            };
        },
    },
     {
        id: 'street_performance',
        name: 'Уличное выступление',
        description: 'Играть на гитаре, петь или показывать фокусы. Зависит от Харизмы.',
        category: 'resource',
        subCategory: 'survival',
        cost: 0,
        requirementsMet: (state) => state.charisma.level >= 3,
        execute: (state: GameState) => {
            const earnings = Math.floor(Math.random() * 41) + 10 + (state.charisma.level * 5);
            const boost = state.temporaryIncomeBoost;
            const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
            return {
                newState: {
                    money: state.money + finalEarnings,
                    hunger: clamp(state.hunger - 5, 0, 100),
                    motivation: clamp(state.motivation + 5, 0, 100),
                },
                log: `Ваше выступление понравилось публике! Вы заработали $${finalEarnings.toFixed(2)}.`,
            };
        },
    },
    // Crime Actions
    {
        id: 'pickpocketing',
        name: 'Карманные кражи',
        description: 'Незаметно вытащить кошелек у зазевавшегося прохожего. Риск быть пойманным.',
        category: 'resource',
        subCategory: 'crime',
        cost: 0,
        requirementsMet: (state) => state.dexterity.level >= 2,
        execute: (state: GameState) => {
            const successChance = 0.5 + (state.dexterity.level - 2) * 0.1;
            if (Math.random() < successChance) {
                 const earnings = Math.floor(Math.random() * 16) + 5;
                 const boost = state.temporaryIncomeBoost;
                 const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
                 return { newState: { money: state.money + finalEarnings, policeAttention: clamp(state.policeAttention + 1, 0, 10) }, log: `Удачная кража. В кошельке было $${finalEarnings.toFixed(2)}.` };
            } else {
                return { newState: { policeAttention: clamp(state.policeAttention + 5, 0, 10), health: clamp(state.health - 5, 0, 100) }, log: 'Вас поймали за руку! Хорошо, что удалось убежать.' };
            }
        },
    },
    {
        id: 'mugging',
        name: 'Ограбление',
        description: 'Отобрать деньги у прохожего в темном переулке. Высокий риск.',
        category: 'resource',
        subCategory: 'crime',
        cost: 0,
        requirementsMet: (state) => state.dexterity.level >= 4 && state.hasKnife,
        execute: (state: GameState) => {
            const successChance = 0.6 + (state.dexterity.level - 4) * 0.05;
            if (Math.random() < successChance) {
                 const earnings = Math.floor(Math.random() * 31) + 20;
                 const boost = state.temporaryIncomeBoost;
                 const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
                 return { newState: { money: state.money + finalEarnings, policeAttention: clamp(state.policeAttention + 3, 0, 10) }, log: `Ограбление прошло успешно. Вы добыли $${finalEarnings.toFixed(2)}.` };
            } else {
                return { newState: { policeAttention: clamp(state.policeAttention + 10, 0, 10), health: clamp(state.health - 20, 0, 100) }, log: 'Жертва дала отпор и вызвала полицию. Вы еле унесли ноги.' };
            }
        },
    },
    {
        id: 'steal_car',
        name: 'Украсть машину',
        description: 'Угнать припаркованный автомобиль, чтобы продать его на запчасти.',
        category: 'resource',
        subCategory: 'crime',
        cost: 0,
        requirementsMet: (state) => state.dexterity.level >= 6 && state.intelligence.level >= 4,
        execute: (state: GameState) => {
            const successChance = 0.4 + (state.dexterity.level - 6) * 0.05 + (state.intelligence.level - 4) * 0.05;
            if (Math.random() < successChance) {
                 return { newState: { hasCar: true, policeAttention: clamp(state.policeAttention + 10, 0, 10) }, log: `Вы успешно угнали машину! Теперь ее можно продать.` };
            } else {
                return { newState: { inJail: true, daysInJail: 5, policeAttention: clamp(state.policeAttention + 20, 0, 10) }, log: 'Сигнализация сработала, и вас арестовали на месте преступления. 5 дней тюрьмы.' };
            }
        },
    },
    // IT Actions
    {
        id: 'freelance_gig',
        name: 'Мелкий фриланс-заказ',
        description: 'Найти в интернете небольшой заказ на верстку или простой скрипт.',
        category: 'resource',
        subCategory: 'it',
        cost: 0,
        requirementsMet: (state) => state.intelligence.level >= 3 && state.hasPhone,
        execute: (state: GameState) => {
             const earnings = Math.floor(Math.random() * 51) + 50 + (state.intelligence.level * 10);
             const boost = state.temporaryIncomeBoost;
             const finalEarnings = boost && state.day <= boost.endDay ? earnings * boost.multiplier : earnings;
             return {
                newState: {
                    money: state.money + finalEarnings,
                    motivation: clamp(state.motivation - 10, 0, 100),
                },
                log: `Вы выполнили заказ и получили $${finalEarnings.toFixed(2)}.`,
            };
        },
    },
    // Needs Actions
    {
        id: 'buy_food',
        name: 'Купить еды',
        description: 'Купить шаурму или другой фастфуд, чтобы утолить голод.',
        category: 'needs',
        subCategory: 'needs',
        cost: 5,
        requirementsMet: (state) => state.money >= 5,
        execute: (state: GameState) => ({
            newState: {
                money: state.money - 5,
                hunger: 100,
                health: clamp(state.health + (state.hunger < 20 ? 5 : 0), 0, 100),
            },
            log: 'Вы сытно поели. Голод утолен.',
        }),
    },
    {
        id: 'buy_groceries',
        name: 'Закупиться продуктами',
        description: 'Купить продукты на неделю. Требуется арендованное жилье с холодильником.',
        category: 'needs',
        subCategory: 'needs',
        cost: 35,
        requirementsMet: (state) => state.money >= 35 && (state.hasRentedApartment || state.hasApartment),
        execute: (state: GameState) => {
            const currentGroceries = state.inventory.find(i => i.id === 'groceries');
            let newInventory;
            if (currentGroceries) {
                newInventory = state.inventory.map(i => i.id === 'groceries' ? {...i, quantity: i.quantity + 7} : i);
            } else {
                newInventory = [...state.inventory, { id: 'groceries', name: 'Запас продуктов', quantity: 7 }];
            }
             return {
                newState: {
                    money: state.money - 35,
                    inventory: newInventory
                },
                log: 'Вы купили продуктов на неделю.',
            };
        }
    },
    {
        id: 'wash_fountain',
        name: 'Умыться в фонтане',
        description: 'Быстро привести себя в порядок, используя общественный фонтан.',
        category: 'needs',
        subCategory: 'needs',
        cost: 0,
        requirementsMet: () => true,
        execute: (state: GameState) => ({
            newState: {
                hygiene: clamp(state.hygiene + 20, 0, 100),
            },
            log: 'Вы умылись. Стало немного свежее.',
        }),
    },
    {
        id: 'shower_hostel',
        name: 'Принять душ в хостеле',
        description: 'Полноценно помыться. Доступно только при проживании в хостеле.',
        category: 'needs',
        subCategory: 'needs',
        cost: 0,
        requirementsMet: (state) => state.hostelDays > 0,
        execute: (state: GameState) => ({ newState: { hygiene: 100 }, log: 'Горячий душ - это блаженство! Вы чувствуете себя человеком.' }),
    },
    {
        id: 'warm_up',
        name: 'Греться у костра',
        description: 'Развести костер, чтобы согреться в холодную погоду.',
        category: 'needs',
        subCategory: 'needs',
        cost: 0,
        requirementsMet: (state) => state.weather === 'Мороз',
        execute: (state: GameState) => ({
            newState: { health: clamp(state.health + 10, 0, 100) },
            log: 'Вы развели костер и немного согрелись.',
        }),
    },
    // Social Actions
    {
        id: 'talk_to_vasya',
        name: 'Поговорить с Васьком',
        description: 'Узнать последние сплетни или получить мудрый совет от старого бродяги.',
        category: 'social',
        requirementsMet: (state) => {
            const vasya = state.companions.find(c => c.id === 'vasya');
            return !!vasya?.isRecruited;
        },
        cost: 0,
        execute: (state) => {
            const vasya = state.companions.find(c => c.id === 'vasya');
            if (vasya?.questActive && !vasya.questCompleted) {
                return { newState: {}, log: 'Васек: "Ну что, нашел мои часы? Они где-то в заброшках должны быть..."' };
            }
            if (vasya?.questCompleted) {
                return { newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: 'Вы душевно поговорили с Васьком. Его мудрость и поддержка придают вам сил.' };
            }
            return { newState: {}, log: 'Вы поболтали с Васьком о жизни. Он рассказал пару забавных историй.' };
        }
    },
    {
        id: 'buy_food_for_vasya',
        name: 'Купить Ваську еды',
        description: 'Угостить старого друга горячей едой.',
        category: 'social',
        cost: 3,
        requirementsMet: (state) => {
            const vasya = state.companions.find(c => c.id === 'vasya');
            return !!vasya?.isRecruited && state.money >= 3;
        },
        execute: (state) => ({
            newState: { money: state.money - 3, motivation: clamp(state.motivation + 5, 0, 100) },
            log: 'Вы угостили Васька. Он очень благодарен. Делать добро приятно.'
        })
    },
    {
        id: 'feed_vasya_first',
        name: '🍜 Угостить Ваську едой',
        description: 'Первое угощение Васьки ($50) - он откроет вам свои истории и станет верным другом.',
        category: 'social',
        cost: 50,
        requirementsMet: (state) => state.money >= 50,
        execute: (state: GameState) => ({
            newState: { 
                money: state.money - 50, 
                vasyaEventTriggered: true,
                vasyaRelationship: 100,
                charisma: { ...state.charisma, xp: state.charisma.xp + 15 }
            },
            log: '🤝 Вы угостили Ваську горячей едой! Он очень благодарен и теперь считает вас настоящим другом. 💬 +15 XP Харизма!',
            xp: { skill: 'charisma', amount: 15 }
        })
    },
    {
        id: 'programming_course',
        name: '💻 Пройти онлайн-курс программирования',
        description: 'Пройти интенсивный онлайн-курс по программированию ($300) и разблокировать IT бизнес. Требует интеллект уровня 2+.',
        category: 'social',
        cost: 300,
        requirementsMet: (state) => state.money >= 300 && state.intelligence.level >= 2,
        execute: (state: GameState) => ({
            newState: { 
                hasITBusiness: true,
                money: state.money - 300,
                intelligence: { ...state.intelligence, xp: state.intelligence.xp + 40 }
            },
            log: '💻 Вы прошли онлайн-курс программирования! Теперь вы понимаете основы разработки и можете создавать свои IT проекты. 🖥️ IT БИЗНЕС ОТКРЫТ! 🧠 +40 XP Интеллект!',
            xp: { skill: 'intelligence', amount: 40 }
        })
    },
    // НОВЫЕ СОЦИАЛЬНЫЕ ДЕЙСТВИЯ ДЛЯ ПРОКАЧКИ
    {
        id: 'practice_dexterity',
        name: '🎯 Тренировка ловкости',
        description: 'Потренировать ловкость рук - жонглирование, ловля, точность.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.health > 40,
        execute: (state: GameState) => ({
            newState: { 
                dexterity: { ...state.dexterity, xp: state.dexterity.xp + 20 },
                health: clamp(state.health - 5, 0, 100)
            },
            log: '🎯 Ты потренировал ловкость рук! Ловить и бросать стало проще. 🤲 +20 XP Ловкость!',
            xp: { skill: 'dexterity', amount: 20 }
        })
    },
    {
        id: 'street_charm',
        name: '😊 Уличное обаяние',
        description: 'Практиковать харизму на улице - флирт, шутки, убеждение прохожих.',
        category: 'social',
        cost: 0,
        requirementsMet: () => true,
        execute: (state: GameState) => ({
            newState: { 
                charisma: { ...state.charisma, xp: state.charisma.xp + 20 },
                money: state.money + 10
            },
            log: '😊 Ты очаровал прохожих! Заработал денег и улучшил харизму. 💬 +20 XP Харизма, +$10!',
            xp: { skill: 'charisma', amount: 20 }
        })
    },
    {
        id: 'study_street_smarts',
        name: '🧠 Уличная смекалка',
        description: 'Изучить жизненные уроки у опытных людей на улице.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.motivation > 30,
        execute: (state: GameState) => ({
            newState: { 
                intelligence: { ...state.intelligence, xp: state.intelligence.xp + 15 },
                motivation: clamp(state.motivation + 5, 0, 100)
            },
            log: '🧠 Ты узнал ценные жизненные уроки! Интеллект растет. 🧠 +15 XP Интеллект!',
            xp: { skill: 'intelligence', amount: 15 }
        })
    },
    {
        id: 'juggling_money',
        name: '🤹 Жонглирование (ловкость)',
        description: 'Тренировать ловкость через жонглирование предметами.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.health > 35,
        execute: (state: GameState) => ({
            newState: { 
                dexterity: { ...state.dexterity, xp: state.dexterity.xp + 25 }
            },
            log: '🤹 Ты мастерски жонглировал! Ловкость значительно выросла! 🤲 +25 XP Ловкость!',
            xp: { skill: 'dexterity', amount: 25 }
        })
    },
    {
        id: 'persuasion_practice',
        name: '💬 Практика убеждения',
        description: 'Убеждать людей в разные вещи - тренировка красноречия и харизмы.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.charisma.level >= 2,
        execute: (state: GameState) => ({
            newState: { 
                charisma: { ...state.charisma, xp: state.charisma.xp + 30 },
                motivation: clamp(state.motivation + 10, 0, 100)
            },
            log: '💬 Ты успешно убедил кого-то! Харизма растет! 😊 +30 XP Харизма!',
            xp: { skill: 'charisma', amount: 30 }
        })
    },
    {
        id: 'puzzle_solving',
        name: '🧩 Решение головоломок',
        description: 'Решать умные головоломки - развивает логику и интеллект.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.motivation > 40,
        execute: (state: GameState) => ({
            newState: { 
                intelligence: { ...state.intelligence, xp: state.intelligence.xp + 25 },
                motivation: clamp(state.motivation - 10, 0, 100)
            },
            log: '🧩 Ты решил сложную головоломку! Интеллект развивается. 🧠 +25 XP Интеллект!',
            xp: { skill: 'intelligence', amount: 25 }
        })
    },
    {
        id: 'stealth_training',
        name: '🥷 Скрытность (ловкость)',
        description: 'Тренировка скрытности и тихого передвижения.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.dexterity.level >= 1 && state.motivation > 25,
        execute: (state: GameState) => ({
            newState: { 
                dexterity: { ...state.dexterity, xp: state.dexterity.xp + 18 },
                health: clamp(state.health + 5, 0, 100)
            },
            log: '🥷 Ты потренировался в скрытности! Движения стали тише и плавнее. 🤲 +18 XP Ловкость!',
            xp: { skill: 'dexterity', amount: 18 }
        })
    },
    // Shop Actions
    {
        id: 'buy_newspaper',
        name: 'Купить газету',
        description: 'Чтение расширяет кругозор и дает немного опыта Интеллекта.',
        category: 'shop',
        subCategory: 'tools',
        cost: 2,
        requirementsMet: (state) => state.money >= 2,
        execute: (state: GameState) => ({ newState: { money: state.money - 2 }, log: 'Вы купили и прочитали газету. +10 XP Интеллекта.' }),
    },
    {
        id: 'buy_phone',
        name: 'Купить старый телефон',
        description: 'Телефон необходим для поиска постоянной работы и доступа к IT-фрилансу.',
        category: 'shop',
        subCategory: 'tools',
        cost: 50,
        requirementsMet: (state) => state.money >= 50 && !state.hasPhone,
        isEquipped: (state) => state.hasPhone,
        execute: (state: GameState) => ({ newState: { money: state.money - 50, hasPhone: true }, log: 'У вас появился телефон!' }),
    },
    {
        id: 'buy_passport',
        name: 'Купить поддельный паспорт',
        description: 'Паспорт необходим для аренды жилья и устройства на официальную работу.',
        category: 'shop',
        subCategory: 'black_market',
        cost: 250,
        requirementsMet: (state) => state.money >= 250 && !state.hasPassport,
        isEquipped: (state) => state.hasPassport,
        execute: (state: GameState) => ({ newState: { money: state.money - 250, hasPassport: true }, log: 'Теперь у вас есть документы. Многие двери открыты.' }),
    },
     {
        id: 'buy_diploma',
        name: 'Купить диплом ВУЗа',
        description: 'Диплом о высшем образовании откроет вам путь к офисной работе и IT.',
        category: 'shop',
        subCategory: 'black_market',
        cost: 1000,
        requirementsMet: (state) => state.money >= 1000 && !state.hasDiploma,
        isEquipped: (state) => state.hasDiploma,
        execute: (state: GameState) => ({ newState: { money: state.money - 1000, hasDiploma: true }, log: 'Вы стали дипломированным специалистом... по крайней мере, на бумаге. (+500 XP Интеллекта)' }),
    },
    {
        id: 'buy_knife',
        name: 'Купить нож',
        description: 'Может пригодиться для самообороны.',
        category: 'shop',
        subCategory: 'black_market',
        cost: 100,
        requirementsMet: (state) => state.money >= 100 && !state.hasKnife,
        isEquipped: (state) => state.hasKnife,
        execute: (state: GameState) => ({ newState: { money: state.money - 100, hasKnife: true }, log: 'Вы купили нож. Стало как-то спокойнее.' }),
    },
    {
        id: 'buy_gun',
        name: 'Купить пистолет',
        description: 'Серьезный аргумент в любом споре.',
        category: 'shop',
        subCategory: 'black_market',
        cost: 1500,
        requirementsMet: (state) => state.money >= 1500 && !state.hasGun && state.factionRelations.bandits > 20,
        isEquipped: (state) => state.hasGun,
        execute: (state: GameState) => ({ newState: { money: state.money - 1500, hasGun: true }, log: 'Вы нелегально приобрели пистолет.' }),
    },
    {
        id: 'buy_ak47',
        name: 'Купить АК-47',
        description: 'Оружие массового убеждения.',
        category: 'shop',
        subCategory: 'black_market',
        cost: 5000,
        requirementsMet: (state) => state.money >= 5000 && !state.hasAK47 && state.factionRelations.bandits > 80,
        isEquipped: (state) => state.hasAK47,
        execute: (state: GameState) => ({ newState: { money: state.money - 5000, hasAK47: true }, log: 'Теперь вы представляете серьезную угрозу.' }),
    },
     {
        id: 'buy_car',
        name: 'Купить подержанную машину',
        description: 'Личный транспорт для быстрого перемещения.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 5000,
        requirementsMet: (state) => state.money >= 5000 && !state.hasCar,
        isEquipped: (state) => state.hasCar,
        execute: (state: GameState) => ({ newState: { money: state.money - 5000, hasCar: true }, log: 'Вы купили старенькую, но свою машину.' }),
    },
     {
        id: 'buy_helicopter',
        name: 'Купить вертолет',
        description: 'Предельное выражение статуса.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 500000,
        requirementsMet: (state) => state.money >= 500000 && !state.hasHelicopter,
        isEquipped: (state) => state.hasHelicopter,
        execute: (state: GameState) => ({ newState: { money: state.money - 500000, hasHelicopter: true }, log: 'Пробки? Не, не слышал.' }),
    },
    {
        id: 'rent_hostel',
        name: 'Снять койку в хостеле',
        description: 'Обеспечить себе крышу над головой и душ на неделю.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 20,
        requirementsMet: (state) => state.money >= 20,
        execute: (state: GameState) => ({ newState: { money: state.money - 20, hostelDays: (state.hostelDays > 0 ? state.hostelDays : 0) + 7 }, log: 'Вы оплатили койку в хостеле на 7 дней.' }),
    },
     {
        id: 'rent_apartment',
        name: 'Арендовать комнату',
        description: 'Снять отдельную комнату. Требуется паспорт.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 50,
        requirementsMet: (state) => state.money >= 50 && state.hasPassport && !state.hasRentedApartment,
        isEquipped: (state) => state.hasRentedApartment,
        execute: (state: GameState) => ({ newState: { money: state.money - 50, hasRentedApartment: true }, log: 'Вы арендовали комнату на неделю. Теперь у вас есть свой угол.' }),
    },
    {
        id: 'buy_apartment',
        name: 'Купить квартиру',
        description: 'Купить собственное жилье и навсегда забыть об улице.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 30000,
        requirementsMet: (state) => state.money >= 30000 && !state.hasApartment,
        isEquipped: (state) => state.hasApartment,
        execute: (state: GameState) => ({ newState: { money: state.money - 30000, hasApartment: true, hasRentedApartment: false }, log: 'Поздравляем! Вы купили собственную квартиру!' }),
    },
    {
        id: 'rent_office',
        name: 'Арендовать офис',
        description: 'Небольшой офис для начала IT-бизнеса.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 200,
        requirementsMet: (state) => state.money >= 200 && !state.hasRentedOffice && !state.hasOffice,
        isEquipped: (state) => state.hasRentedOffice,
        execute: (state: GameState) => ({ newState: { money: state.money - 200, hasRentedOffice: true }, log: 'Вы арендовали небольшой офис. Время начинать дела!' }),
    },
    {
        id: 'buy_office',
        name: 'Купить офис',
        description: 'Собственный офис для серьезного бизнеса.',
        category: 'shop',
        subCategory: 'real_estate',
        cost: 75000,
        requirementsMet: (state) => state.money >= 75000 && !state.hasOffice,
        isEquipped: (state) => state.hasOffice,
        execute: (state: GameState) => ({ newState: { money: state.money - 75000, hasOffice: true, hasRentedOffice: false, itProject: {...state.itProject, isFrozen: false} }, log: 'Вы купили собственный офис. Ваш IT-проект разморожен (если был заморожен).' }),
    },
    {
        id: 'hire_personal_chef',
        name: 'Нанять личного повара',
        description: 'Повар будет готовить для вас, поддерживая сытость на максимуме. З/П: $500/неделю.',
        category: 'shop',
        subCategory: 'tools',
        cost: 2000,
        requirementsMet: (state) => state.money >= 2000 && !state.hasPersonalChef && state.hasApartment,
        isEquipped: (state) => !!state.hasPersonalChef,
        execute: (state: GameState) => ({ newState: { money: state.money - 2000, hasPersonalChef: true }, log: 'Вы наняли личного повара. Теперь о еде можно не беспокоиться.' }),
    },
    {
        id: 'buy_gym_membership',
        name: 'Пожизненный абонемент в фитнес-клуб',
        description: 'Неограниченный доступ к лучшему фитнес-клубу города. Ваше здоровье и гигиена всегда будут в норме.',
        category: 'shop',
        subCategory: 'tools',
        cost: 15000,
        requirementsMet: (state) => state.money >= 15000 && !state.hasGymMembership && state.hasApartment,
        isEquipped: (state) => !!state.hasGymMembership,
        execute: (state: GameState) => ({ newState: { money: state.money - 15000, hasGymMembership: true }, log: 'Вы приобрели пожизненный абонемент. Ваше тело скажет вам спасибо.' }),
    },
    {
        id: 'buy_full_insurance',
        name: 'Полная медицинская страховка ("Каска")',
        description: 'Лучшая страховка, которая защитит вас от любых проблем со здоровьем.',
        category: 'shop',
        subCategory: 'tools',
        cost: 25000,
        requirementsMet: (state) => state.money >= 25000 && !state.hasFullInsurance && state.hasApartment,
        isEquipped: (state) => !!state.hasFullInsurance,
        execute: (state: GameState) => ({ newState: { money: state.money - 25000, hasFullInsurance: true }, log: 'Вы купили полную страховку. Теперь вы практически неуязвимы.' }),
    },
    {
        id: 'read_book',
        name: 'Купить и прочитать книгу',
        description: 'Чтение полезно для ума.',
        category: 'shop',
        subCategory: 'tools',
        cost: 20,
        requirementsMet: (state) => state.money >= 20,
        execute: (state: GameState) => ({ newState: { money: state.money - 20 }, log: 'Вы прочитали интересную книгу. +20 XP Интеллекта.' }),
    },
    {
        id: 'study_programming',
        name: 'Купить курс по программированию',
        description: 'Серьезное вложение в свои IT-навыки.',
        category: 'shop',
        subCategory: 'tools',
        cost: 150,
        requirementsMet: (state) => state.money >= 150 && state.hasPhone,
        execute: (state: GameState) => ({ newState: { money: state.money - 150 }, log: 'Вы прошли онлайн-курс. +30 XP Интеллекта.' }),
    },
     // Leisure actions
    {
        id: 'leisure_bar',
        name: 'Сходить в бар',
        description: 'Пропустить стаканчик, чтобы расслабиться. Немного повышает Харизму.',
        category: 'leisure',
        cost: 15,
        requirementsMet: (state) => state.money >= 15,
        bonus: "+20 Психика, -5 Гигиена, +10 XP Харизмы",
        execute: (state: GameState) => ({ newState: { money: state.money - 15, motivation: clamp(state.motivation + 20, 0, 100), hygiene: clamp(state.hygiene - 5, 0, 100) }, log: 'Вы хорошо провели время в баре.' }),
    },
    {
        id: 'leisure_club',
        name: 'Пойти в ночной клуб',
        description: 'Танцы, новые знакомства и громкая музыка.',
        category: 'leisure',
        cost: 50,
        requirementsMet: (state) => state.money >= 50 && state.hygiene > 60,
        bonus: "+30 Психика, -10 Гигиена, +25 XP Харизмы",
        execute: (state: GameState) => ({ newState: { money: state.money - 50, motivation: clamp(state.motivation + 30, 0, 100), hygiene: clamp(state.hygiene - 10, 0, 100) }, log: 'Вы оторвались в клубе до утра.' }),
    },
    {
        id: 'leisure_gym',
        name: 'Сходить в спортзал',
        description: 'Поддержать физическую форму.',
        category: 'leisure',
        cost: 20,
        requirementsMet: (state) => state.money >= 20,
        bonus: "+15 Здоровье, +10 Психика, -15 Гигиена, +30 XP Ловкости",
        execute: (state: GameState) => ({ newState: { money: state.money - 20, health: clamp(state.health + 15, 0, 110), motivation: clamp(state.motivation + 10, 0, 100), hygiene: clamp(state.hygiene - 15, 0, 100) }, log: 'Отличная тренировка!' }),
    },
    {
        id: 'leisure_restaurant',
        name: 'Сходить в ресторан',
        description: 'Изысканная еда и приятная атмосфера.',
        category: 'leisure',
        cost: 100,
        requirementsMet: (state) => state.money >= 100 && state.hygiene > 80,
        bonus: "+25 Психика, +100 Сытость, +10 XP Харизмы/Интеллекта",
        execute: (state: GameState) => ({ newState: { money: state.money - 100, motivation: clamp(state.motivation + 25, 0, 100), hunger: 100 }, log: 'Вы насладились ужином в дорогом ресторане.' }),
    },
    {
        id: 'read_library_book',
        name: 'Почитать в библиотеке',
        description: 'Бесплатный способ стать умнее.',
        category: 'leisure',
        cost: 0,
        requirementsMet: () => true,
        bonus: "+5 Психика, +10 XP Интеллекта",
        execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 5, 0, 100) }, log: 'Вы провели время с пользой в тишине библиотеки.' }),
    },
    // Business Actions
    {
        id: 'start_business',
        name: 'Начать бизнес',
        description: 'Начать свой легальный бизнес.',
        category: 'business',
        cost: 0, // Handled by payload
        requirementsMet: (state) => state.money >= 1000000 && (state.intelligence.level >= 4 || state.charisma.level >= 4) && !state.company,
        execute: (state: GameState, action: GameAction) => {
            const { sectorId, investment } = action.payload as { sectorId: BusinessSectorId; investment: number };
            const sector = businessSectors[sectorId];
            if (!sector || state.money < investment) {
                 return { newState: {}, log: 'Не удалось начать бизнес.' };
            }
            
            const createCompany = (name: string, isPlayer: boolean, capital: number, index: number): Company => {
                
                const baseMetric = isPlayer ? 20 : 5 + Math.random() * 15; // Player starts better, competitors are weaker on average
                const metricSpread = isPlayer ? 5 : 10;

                const generateMetric = () => clamp(baseMetric + Math.floor(Math.random() * (metricSpread * 2)) - metricSpread, 10, 40);

                const metrics: CompanyMetrics = { 
                    personnel: generateMetric(), 
                    service: generateMetric(), 
                    interior: generateMetric(), 
                    assortment: generateMetric(),
                };

                return {
                    id: `${sectorId}-${name.replace(/\s/g, '')}-${index}`,
                    name,
                    isPlayer,
                    sectorId,
                    capital,
                    hasPremise: false,
                    priceMultiplier: 1.2,
                    metrics,
                    attractivenessRating: 0,
                    marketShare: 0, marketShareHistory: [],
                    revenue: 0, revenueHistory: [],
                    netProfit: 0, netProfitHistory: [],
                    customerFlow: 0,
                    shares: { total: 1000000, playerOwned: isPlayer ? 1000000 : 0, onMarket: 0, price: 10, priceHistory: [10] },
                    isBankrupt: false,
                    isIPO: false,
                };
            };

            const playerCompany = createCompany(sector.companyNames[Math.floor(Math.random() * sector.companyNames.length)], true, investment, 0);
            
            const competitorNames = sector.companyNames.filter(name => name !== playerCompany.name);
            const competitors: Company[] = Array.from({ length: 3 }).map((_, i) => {
                const name = competitorNames[i % competitorNames.length];
                const compCapital = investment * (0.2 + Math.random() * 0.8); // Competitors start with less capital
                return createCompany(name, false, compCapital, i + 1);
            });

            return {
                newState: {
                    money: state.money - investment,
                    company: playerCompany,
                    competitors: competitors,
                },
                log: `Вы основали компанию "${playerCompany.name}" в секторе "${sector.name}" с начальным капиталом $${investment.toLocaleString('en-US')}!`
            }
        },
    },
    {
        id: 'invest_in_company',
        name: 'Инвестировать в компанию',
        description: 'Перевести личные средства в капитал компании.',
        category: 'business',
        cost: 0,
        requirementsMet: (state) => !!state.company,
        execute: (state: GameState, action: GameAction) => {
             if (!state.company) return { newState: {}, log: '' };
            const { amount } = action.payload;
            if (state.money < amount) return {newState: {}, log: "Недостаточно личных средств."};

            const newCompany: Company = {
                ...state.company,
                capital: state.company.capital + amount,
            };
            return {
                newState: { money: state.money - amount, company: newCompany },
                log: `Вы инвестировали $${amount.toLocaleString('en-US')} в свою компанию.`,
            };
        }
    },
    {
        id: 'ipo',
        name: 'Провести IPO',
        description: 'Сделать компанию публичной, продав 40% акций.',
        category: 'business',
        cost: 0,
        requirementsMet: (state) => {
            if (!state.company || state.company.isIPO) return false;
            const avgRevenue = state.company.revenueHistory.slice(-4).reduce((a, b) => a + b, 0) / (state.company.revenueHistory.slice(-4).length || 1);
            const lastProfit = state.company.netProfitHistory.slice(-1)[0] || 0;
            return avgRevenue > 500000 && lastProfit > 0;
        },
        execute: (state: GameState) => {
            if (!state.company) return { newState: {}, log: '' };
            const sharesToSell = state.company.shares.total * 0.4;
            const ipoEarnings = sharesToSell * state.company.shares.price;
            const newCompany: Company = { 
                ...state.company, 
                isIPO: true,
                shares: {
                    ...state.company.shares,
                    onMarket: sharesToSell,
                    playerOwned: state.company.shares.total - sharesToSell,
                }
            };
            return {
                newState: { 
                    company: newCompany,
                    money: state.money + ipoEarnings,
                 },
                log: `Поздравляем! Ваша компания ${state.company.name} успешно вышла на биржу! Вы продали 40% акций и заработали $${ipoEarnings.toLocaleString('en-US')}.`,
            };
        }
    },
    {
        id: 'acquire_company',
        name: 'Поглотить компанию',
        description: 'Поглотить компанию конкурента, владея >51% акций.',
        category: 'business',
        cost: 0,
        requirementsMet: (state, action) => {
            if (!state.company || !action?.payload?.companyId) return false;
            const companyToAcquire = state.competitors.find(c => c.id === action.payload.companyId);
            if (!companyToAcquire) return false;
            const playerShares = state.portfolio?.[companyToAcquire.id]?.shares || 0;
            return (playerShares / companyToAcquire.shares.total) > 0.51;
        },
        execute: (state: GameState, action: GameAction) => {
             if (!state.company || !action?.payload?.companyId) return { newState: {}, log: '' };
             const { companyId } = action.payload;
             const companyToAcquire = state.competitors.find(c => c.id === companyId);
             if (!companyToAcquire) return { newState: {}, log: 'Компания для поглощения не найдена.' };
            
            const newCapital = state.company.capital + companyToAcquire.capital;

            const newMetrics: CompanyMetrics = {
                personnel: (state.company.metrics.personnel + companyToAcquire.metrics.personnel) / 2,
                service: (state.company.metrics.service + companyToAcquire.metrics.service) / 2,
                interior: (state.company.metrics.interior + companyToAcquire.metrics.interior) / 2,
                assortment: (state.company.metrics.assortment + companyToAcquire.metrics.assortment) / 2,
            };

            const emittedShares = Math.floor(state.company.shares.total * 0.5);
            const newSharesTotal = state.company.shares.total + emittedShares;

            const newPlayerCompany: Company = {
                ...state.company,
                capital: newCapital,
                metrics: newMetrics,
                shares: {
                    ...state.company.shares,
                    total: newSharesTotal,
                    playerOwned: state.company.shares.playerOwned + emittedShares,
                }
            };

            const newCompetitors = state.competitors.filter(c => c.id !== companyId);

            const newPortfolio = { ...state.portfolio };
            delete newPortfolio[companyId];

            return {
                newState: {
                    company: newPlayerCompany,
                    competitors: newCompetitors,
                    portfolio: newPortfolio
                },
                log: `Вы успешно поглотили компанию "${companyToAcquire.name}"! Ее капитал и технологии теперь ваши. Ваша компания выпустила новые акции для финансирования сделки.`,
            };
        }
    },
     {
        id: 'set_markup',
        name: 'Установить наценку',
        description: 'Установить ценовой мультипликатор для компании.',
        category: 'business',
        cost: 0,
        requirementsMet: (state) => !!state.company,
        execute: (state: GameState, action: GameAction) => {
            if (!state.company) return { newState: {}, log: '' };
            const { value } = action.payload;
            const newCompany: Company = { ...state.company, priceMultiplier: value };
            return {
                newState: { company: newCompany },
                log: `Вы установили новую наценку: x${value.toFixed(2)}.`,
            };
        }
    },
    {
        id: 'buy_premise',
        name: 'Купить Торговое Помещение',
        description: 'Приобрести собственное помещение для бизнеса.',
        category: 'business',
        cost: 300000,
        requirementsMet: (state) => !!state.company && !state.company.hasPremise && state.company.capital >= 300000,
        execute: (state) => {
            if (!state.company) return { newState: {}, log: '' };
            const newCompany: Company = { ...state.company, hasPremise: true, capital: state.company.capital - 300000 };
            return {
                newState: { company: newCompany },
                log: 'Вы приобрели торговое помещение для своей компании! Это открывает новые возможности для улучшений.'
            };
        }
    },
    {
        id: 'hire_staff',
        name: 'Нанять сотрудника',
        description: 'Увеличить штат для улучшения обслуживания.',
        category: 'business',
        cost: 100000, // This is a base cost, actual cost will be calculated in component
        requirementsMet: (state) => !!state.company && state.company.hasPremise,
        execute: (state, action) => {
             if (!state.company) return { newState: {}, log: '' };
             const cost = action.cost;
             if (state.company.capital < cost) return { newState: {}, log: 'Недостаточно капитала компании.'};

            const newMetrics: CompanyMetrics = {
                ...state.company.metrics,
                personnel: clamp(state.company.metrics.personnel + 5, 0, 100)
            };
            const newCompany: Company = {
                ...state.company,
                metrics: newMetrics,
                capital: state.company.capital - cost
            };
            return {
                newState: { company: newCompany },
                log: `Вы наняли нового сотрудника за $${cost.toLocaleString()}. Уровень метрики "Персонал" вырос.`
            };
        }
    },
    {
        id: 'improve_service',
        name: 'Улучшить Обслуживание',
        description: 'Провести тренинги по сервису для персонала.',
        category: 'business',
        cost: 120000, // Base cost
        requirementsMet: (state) => !!state.company && state.company.hasPremise,
        execute: (state, action) => {
            if (!state.company) return { newState: {}, log: '' };
            const cost = action.cost;
            if (state.company.capital < cost) return { newState: {}, log: 'Недостаточно капитала компании.' };

            const newMetrics: CompanyMetrics = { ...state.company.metrics, service: clamp(state.company.metrics.service + 5, 0, 100) };
            const newCompany: Company = { ...state.company, metrics: newMetrics, capital: state.company.capital - cost };
            return { newState: { company: newCompany }, log: `Вы провели тренинг по сервису за $${cost.toLocaleString()}. Уровень метрики "Обслуживание" вырос.` };
        }
    },
    {
        id: 'improve_interior',
        name: 'Улучшить Интерьер',
        description: 'Сделать ремонт или редизайн помещения.',
        category: 'business',
        cost: 150000, // Base cost
        requirementsMet: (state) => !!state.company && state.company.hasPremise,
        execute: (state, action) => {
            if (!state.company) return { newState: {}, log: '' };
            const cost = action.cost;
            if (state.company.capital < cost) return { newState: {}, log: 'Недостаточно капитала компании.' };

            const newMetrics: CompanyMetrics = { ...state.company.metrics, interior: clamp(state.company.metrics.interior + 5, 0, 100) };
            const newCompany: Company = { ...state.company, metrics: newMetrics, capital: state.company.capital - cost };
            return { newState: { company: newCompany }, log: `Вы сделали ремонт за $${cost.toLocaleString()}. Уровень метрики "Интерьер" вырос.` };
        }
    },
    {
        id: 'improve_assortment',
        name: 'Улучшить Ассортимент',
        description: 'Найти новых поставщиков, расширить выбор.',
        category: 'business',
        cost: 200000, // Base cost
        requirementsMet: (state) => !!state.company && state.company.hasPremise,
        execute: (state, action) => {
             if (!state.company) return { newState: {}, log: '' };
            const cost = action.cost;
            if (state.company.capital < cost) return { newState: {}, log: 'Недостаточно капитала компании.' };

            const newMetrics: CompanyMetrics = { ...state.company.metrics, assortment: clamp(state.company.metrics.assortment + 5, 0, 100) };
            const newCompany: Company = { ...state.company, metrics: newMetrics, capital: state.company.capital - cost };
            return { newState: { company: newCompany }, log: `Вы расширили ассортимент за $${cost.toLocaleString()}. Уровень метрики "Ассортимент" вырос.` };
        }
    }
];

export const marketEvents: MarketEvent[] = [
    { text: "Рынок в панике! Все акции падают на 15-25%.", effect: -0.2, type: 'all' },
    { text: "Бычий рынок! Все акции растут на 10-20%.", effect: 0.15, type: 'all' },
    { text: "Прорыв в IT! Акции технологических компаний взлетели.", effect: 0.3, type: 'sector', sectorId: 'tech' },
    { text: "Скандал в ритейле. Акции розничных сетей обвалились.", effect: -0.25, type: 'sector', sectorId: 'retail' },
    { text: "Новый закон об энергетике. Акции энергетических компаний нестабильны.", effect: 0.1, type: 'sector', sectorId: 'energy' },
];

    
