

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
    { id: 'dishwasher', title: 'Мойщик Посуды (Ресторан "Уют")', salary: 45, requirements: (state) => state.hygiene > 70 && state.dexterity.level >= 2, reqsText: "Гигиена > 70, Ловкость >= 2" },
    { id: 'nightguard', title: 'Ночной Сторож (Стройка)', salary: 55, requirements: (state) => state.health > 85 && state.dexterity.level >= 3, reqsText: "Здоровье > 85, Ловкость >= 3" },
    { id: 'clerk', title: 'Клерк (Офисный центр "City Plaza")', salary: 70, requirements: (state) => !!state.intelligence && state.hasPassport && (state.hasRentedApartment || state.hasApartment) && state.charisma.level >= 5 && state.motivation >= 70 && !!state.hasDiploma, reqsText: "Паспорт, Аренда, Харизма >= 5, Психика >= 70, Диплом" },
    { id: 'taxi_driver', title: 'Водитель Такси', salary: 80, requirements: (state) => state.dexterity.level >= 4 && state.hasPassport && state.health > 70, reqsText: "Ловкость >= 4, Паспорт, Здоровье > 70" },
    { id: 'security_guard', title: 'Охранник (ТЦ "Галилея")', salary: 65, requirements: (state) => state.health > 80 && state.dexterity.level >= 3 && state.hasPassport, reqsText: "Здоровье > 80, Ловкость >= 3, Паспорт" },
    { id: 'delivery_man', title: 'Курьер доставки', salary: 50, requirements: (state) => state.health > 60 && state.dexterity.level >= 2, reqsText: "Здоровье > 60, Ловкость >= 2" },
    { id: 'cleaner', title: 'Уборщик Офиса', salary: 40, requirements: (state) => state.hygiene > 50, reqsText: "Гигиена > 50" },
    { id: 'bartender', title: 'Бармен (Клуб "Небоскреб")', salary: 75, requirements: (state) => state.charisma.level >= 4 && state.hygiene > 80, reqsText: "Харизма >= 4, Гигиена > 80" },
    { id: 'programmer', title: 'Программист (Стартап)', salary: 200, requirements: (state) => state.intelligence.level >= 5 && state.hasPassport, reqsText: "Интеллект >= 5, Паспорт" },
    { id: 'designer', title: 'Дизайнер (Агентство)', salary: 150, requirements: (state) => state.charisma.level >= 4 && state.intelligence.level >= 3, reqsText: "Харизма >= 4, Интеллект >= 3" },
    { id: 'chef', title: 'Повар (Ресторан 5 звёзд)', salary: 120, requirements: (state) => state.health > 80, reqsText: "Здоровье > 80" },
    { id: 'doctor', title: 'Врач (Клиника)', salary: 180, requirements: (state) => state.intelligence.level >= 5 && state.hasPassport && state.hasDiploma, reqsText: "Интеллект >= 5, Паспорт, Диплом" },
    { id: 'teacher', title: 'Учитель (Школа)', salary: 100, requirements: (state) => state.charisma.level >= 3 && state.intelligence.level >= 4, reqsText: "Харизма >= 3, Интеллект >= 4" },
    { id: 'journalist', title: 'Журналист (Газета)', salary: 140, requirements: (state) => state.intelligence.level >= 4 && state.charisma.level >= 3, reqsText: "Интеллект >= 4, Харизма >= 3" },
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
    { id: 'street_thug_1', name: '👊 Уличный хулиган', description: 'Агрессивный парень требует вашу сумку.', threat: 5, loot: 20, choices: [ { id: 'fight_thug', text: 'Дать отпор', requirements: () => true, execute: (state) => ({ newState: { health: clamp(state.health - (Math.random() < 0.4 + state.dexterity.level * 0.05 ? 10 : 30), 0, 100) }, log: Math.random() < 0.4 + state.dexterity.level * 0.05 ? '✅ Вы победили!' : '❌ Вас избили!' }) }, { id: 'run_thug', text: 'Убежать', requirements: () => true, execute: (state) => ({ newState: { health: clamp(state.health - (Math.random() < 0.6 + state.dexterity.level * 0.05 ? 0 : 20), 0, 100) }, log: Math.random() < 0.6 ? '✅ Убежали!' : '❌ Поймали!' }) } ] },
    { id: 'gang_offer', name: '🔴 Предложение от бандитов', description: 'Банда предлагает работу.', threat: 7, loot: 100, choices: [ { id: 'join_gang', text: 'Присоединиться', requirements: () => true, execute: (state) => ({ newState: { factionRelations: { ...state.factionRelations, bandits: Math.min(100, state.factionRelations.bandits + 20) } }, log: '✅ +20 репутация у бандитов' }) }, { id: 'refuse_gang', text: 'Отказаться', requirements: () => true, execute: (state) => ({ newState: { factionRelations: { ...state.factionRelations, bandits: Math.max(0, state.factionRelations.bandits - 15) } }, log: '⚠️ Разозлили бандитов' }) } ] },
    { id: 'drunk_fight', name: '🍻 Пьяная ссора', description: 'Пьяный в баре требует драку.', threat: 4, loot: 10, choices: [ { id: 'fight_drunk', text: 'Дать бой', requirements: () => true, execute: (state) => ({ newState: { health: clamp(state.health - (Math.random() < 0.6 ? 5 : 15), 0, 100) }, log: Math.random() < 0.6 ? '✅ Легко!' : '❌ Сильнее' }) }, { id: 'ignore_drunk', text: 'Уйти', requirements: () => true, execute: (state) => ({ newState: {}, log: '✅ Ушли спокойно' }) } ] },
    { id: 'police_bust', name: '🚓 Полицейский облав', description: 'Облава, проверка документов.', threat: 6, loot: 0, choices: [ { id: 'show_docs', text: 'Документы', requirements: (state) => state.hasPassport, execute: (state) => ({ newState: {}, log: '✅ Отпустили' }) }, { id: 'run_police', text: 'Убежать', requirements: () => true, execute: (state) => ({ newState: { policeAttention: state.policeAttention + (Math.random() < 0.5 ? 0 : 3), inJail: Math.random() < 0.5 ? false : true, daysInJail: Math.random() < 0.5 ? 0 : 3 }, log: Math.random() < 0.5 ? '✅ Скрылись!' : '❌ Тюрьма!' }) } ] },
    { id: 'rival_homeless', name: '😠 Территориальный конфликт', description: 'Другой бездомный на вашем месте.', threat: 5, loot: 5, choices: [ { id: 'fight_rival', text: 'Защитить', requirements: () => true, execute: (state) => ({ newState: { health: clamp(state.health - 20, 0, 100) }, log: '⚔️ Конфликт!' }) }, { id: 'share_space', text: 'Поделиться', requirements: () => true, execute: (state) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '✅ Новый друг!' }) } ] },
    { id: 'robbery', name: '💰 Грабёж на улице', description: 'Двое грабят прохожих рядом с вами.', threat: 8, loot: 50, choices: [ { id: 'help', text: 'Помочь жертве', requirements: () => true, execute: (state) => ({ newState: { health: clamp(state.health - 25, 0, 100), motivation: clamp(state.motivation + 20, 0, 100) }, log: '⚔️ Помогли жертве, но получили пиши!' }) }, { id: 'ignore_robbery', text: 'Не вмешиваться', requirements: () => true, execute: (state) => ({ newState: {}, log: '😐 Прошли мимо' }) } ] },
    { id: 'beggar_scam', name: '🎭 Афёра просящего', description: 'Просящий достаёт нож - это афёра!', threat: 6, loot: 30, choices: [ { id: 'resist', text: 'Дать отпор', requirements: () => true, execute: (state) => ({ newState: { health: clamp(state.health - 15, 0, 100) }, log: '⚔️ Ножевая! Победили!' }) }, { id: 'give_money', text: 'Отдать деньги', requirements: () => true, execute: (state) => ({ newState: { money: Math.max(0, state.money - 30) }, log: '💸 Потеряли $30' }) } ] },
    { id: 'mugging', name: '🔫 Попытка грабежа', description: 'Вас пытаются ограбить трое.', threat: 9, loot: 100, choices: [ { id: 'fight_muggers', text: 'Сопротивляться', requirements: (state) => state.health > 60, execute: (state) => ({ newState: { health: clamp(state.health - 35, 0, 100) }, log: '⚔️ Жестокая схватка!' }) }, { id: 'comply', text: 'Отдать всё', requirements: () => true, execute: (state) => ({ newState: { money: 0 }, log: '💸 Потеряли всё!' }) } ] },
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
    },
    { id: 'bag_loss', name: '😱 Потеря рюкзака', description: 'Вы случайно оставили рюкзак в метро. Может, вернут?', optionA: { text: 'Вернуться искать.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.5 ? state.money - 50 : state.money }, log: Math.random() < 0.5 ? '❌ Всё уже украдено!' : '✅ Нашли! Все вещи целы!' }) }, optionB: { text: 'Забыть и идти дальше.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 15, 0, 100) }, log: '😔 Потеря не дает покоя.' }) } },
    { id: 'free_shower', name: '🚿 Бесплатный душ', description: 'Благотворительный центр предлагает душ и чистую одежду.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { hygiene: 100, motivation: clamp(state.motivation + 15, 0, 100) }, log: '🚿 Вы чувствуете себя человеком!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '😔 Гордость не позволяет.' }) } },
    { id: 'stolen_bicycle', name: '🚴 Украденный велосипед', description: 'Вы видите свой велосипед, украденный неделю назад! Вор его ремонтирует.', optionA: { text: 'Попросить вернуть.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.3 ? state.money + 150 : state.money, motivation: clamp(state.motivation + (Math.random() < 0.3 ? 20 : -20), 0, 100) }, log: Math.random() < 0.3 ? '✅ Вернули деньги за это!' : '⚠️ Помешали работе воров...' }) }, optionB: { text: 'Проигнорировать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: '😒 Вернуться нечего.' }) } },
    { id: 'cat_encounter', name: '🐱 Встреча с кошкой', description: 'Дружелюбная кошка просит у вас еды и ласки.', optionA: { text: 'Поиграть с кошкой.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '🐱 Кошка мурлычет на вас. Странно, как вас это радует.' }) }, optionB: { text: 'Дать ей еды.', execute: (state: GameState) => { const food = state.inventory.find(i => i.id === 'groceries'); return food ? { newState: { inventory: state.inventory.map(i => i.id === 'groceries' ? {...i, quantity: i.quantity - 1} : i).filter(i => i.quantity > 0), motivation: clamp(state.motivation + 15, 0, 100) }, log: '🐱 Кошка счастлива!' } : { newState: { motivation: clamp(state.motivation + 5, 0, 100) }, log: '🐱 Кошка голодна, но вы тоже.' } } },
    { id: 'rain_shelter', name: '☔ Укрытие от дождя', description: 'Сильный ливень. Вы видите заброшенный магазин с крышей.', optionA: { text: 'Спрятаться внутри.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 10, 0, 100), hygiene: clamp(state.hygiene - 5, 0, 100) }, log: '☔ Сухо и безопасно. За окном шторм.' }) }, optionB: { text: 'Идти дальше в дождь.', execute: (state: GameState) => ({ newState: { health: clamp(state.health - 15, 0, 100), hygiene: clamp(state.hygiene - 10, 0, 100) }, log: '☔ Промокли полностью. Холодно!' }) } },
    { id: 'lost_child', name: '👧 Потерянный ребенок', description: 'Плачущий ребенок ищет маму. Может помочь?', optionA: { text: 'Помочь найти маму.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100), money: Math.random() < 0.6 ? state.money + 100 : state.money }, log: Math.random() < 0.6 ? '👧 Мама благодарна! +$100!' : '👧 Спасибо. Ребенок счастлив!' }) }, optionB: { text: 'Пройти мимо.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '😔 Совесть мучает.' }) } },
    { id: 'free_concert', name: '🎵 Бесплатный концерт', description: 'На площади играет местная оркестр. Люди собираются.', optionA: { text: 'Слушать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎵 Музыка дарует отвлечение от забот.' }) }, optionB: { text: 'Попросить денег у слушателей.', execute: (state: GameState) => ({ newState: { money: state.money + (20 + Math.random() * 30) }, log: '💰 +$20-50! Люди щедры во время музыки.' }) } },
    { id: 'police_friendly', name: '🚓 Дружелюбный полицейский', description: 'Полицейский угощает вас горячим чаем из термоса.', optionA: { text: 'Принять.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 5, 0, 100), policeAttention: Math.max(0, state.policeAttention - 2) }, log: '🚓 Чай теплый и добрый. Полицейский улыбается.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🚓 Полицейский пожимает плечами и пьёт сам.' }) } },
    { id: 'old_friend', name: '👬 Встреча со старым другом', description: 'Вы видите друга из прошлой жизни! Он вас узнал.', optionA: { text: 'Поговорить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100), money: Math.random() < 0.4 ? state.money + 50 : state.money }, log: Math.random() < 0.4 ? '👬 Друг помог немного деньгами!' : '👬 Приятная беседа.' }) }, optionB: { text: 'Скрыться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '😔 Вам стыдно перед прошлым.' }) } },
    { id: 'food_market_closing', name: '🥬 Закрытие рынка', description: 'Продавцы на рынке выбрасывают непроданные овощи.', optionA: { text: 'Собрать овощи.', execute: (state: GameState) => ({ newState: { hunger: clamp(state.hunger + 30, 0, 100), hygiene: clamp(state.hygiene - 10, 0, 100) }, log: '🥬 Овощи немного помяты, но это лучше, чем голодать!' }) }, optionB: { text: 'Попросить денег за помощь.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.5 ? state.money + 30 : state.money }, log: Math.random() < 0.5 ? '💰 Продавец дал вам денег!' : '❌ Отказали.' }) } },
    { id: 'card_game', name: '🃏 Карточная игра', description: 'Бомжи играют в карты за деньги. Вас приглашают.', optionA: { text: 'Играть.', execute: (state: GameState) => { const win = Math.random() < 0.35; return { newState: { money: state.money + (win ? 100 : -50) }, log: win ? '🃏 Удача с вами! +$100!' : '🃏 Проиграли $50...' } } }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🃏 Разумное решение. Карточники могут обманывать.' }) } },
    { id: 'medical_clinic', name: '⚕️ Бесплатная клиника', description: 'Врач без платежей проверяет бездомных. Ваша очередь.', optionA: { text: 'Проверяться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 20, 0, 100) }, log: '⚕️ Врач дал лекарства. Вам намного лучше!' }) }, optionB: { text: 'Пройти мимо.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: '⚕️ Может, завтра...' }) } },
    { id: 'church_help', name: '⛪ Церковная помощь', description: 'Священник предлагает мало и место ночевки.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 15, 0, 100), motivation: clamp(state.motivation + 10, 0, 100) }, log: '⛪ Теплое место, хороший суп и тишина.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '⛪ Вы предпочитаете свободу.' }) } },
    { id: 'train_jump', name: '🚂 Прыжок на поезд', description: 'Товарный поезд медленно проходит. Можно прыгнуть.', optionA: { text: 'Прыгнуть на поезд.', execute: (state: GameState) => { const success = Math.random() < 0.5 + (state.dexterity.level * 0.05); return { newState: { health: state.health - (success ? 0 : 30), money: state.money + (success ? 100 : 0) }, log: success ? '🚂 Прыгнули успешно! Можно проехать бесплатно в другой город и найти работу!' : '🚂 Упали! Больно!' } } }, optionB: { text: 'Не рисковать.', execute: (state: GameState) => ({ newState: {}, log: '🚂 Вы живы. И здоровы.' }) } },
    { id: 'night_cold', name: '❄️ Морозная ночь', description: 'Температура опускается ниже нуля. Срочно нужно укрытие!', optionA: { text: 'Найти тепло.', execute: (state: GameState) => ({ newState: { health: clamp(state.health - 10, 0, 100) }, log: '❄️ Нашли подземелье. Холодно, но не смертельно.' }) }, optionB: { text: 'Прожить ночь на улице.', execute: (state: GameState) => ({ newState: { health: clamp(state.health - 40, 0, 100) }, log: '❄️ Ужасная ночь. Чуть не замерз. -40 здоровья!' }) } },
    { id: 'book_gift', name: '📖 Подарок - Книга', description: 'Волонтер предлагает книгу. "Может, отвлечь от забот?"', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '📖 Книга помогает забыть про беды. Спасение.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '📖 Не до книг, когда голодаешь.' }) } },
    { id: 'bottle_collection', name: '🍾 Сбор бутылок', description: 'Вы видите место со множеством пустых бутылок. Можно заработать на утилизации.', optionA: { text: 'Собрать все.', execute: (state: GameState) => ({ newState: { money: state.money + 50, hygiene: clamp(state.hygiene - 15, 0, 100) }, log: '🍾 Грязная работа, но +$50!' }) }, optionB: { text: 'Поискать коробку.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.4 ? state.money + 80 : state.money + 10 }, log: '🍾 Нашли несколько коробок пива! Легче, чем бутылки одну-одну.' }) } },
    { id: 'gang_protection', name: '🔴 Предложение защиты', description: 'Банда предлагает вам "защиту" за $20 в день.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: clamp(state.money - 20, 0, state.money), policeAttention: 0, factionRelations: { ...state.factionRelations, bandits: Math.min(100, state.factionRelations.bandits + 10) } }, log: '🔴 +10 банднитский репутации. -$20.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { factionRelations: { ...state.factionRelations, bandits: Math.max(0, state.factionRelations.bandits - 5) } }, log: '🔴 -5 репутации. Бандиты недовольны.' }) } },
    { id: 'meditation_spot', name: '🧘 Место для медитации', description: 'Вы нашли тихое место с видом на реку. Идеально для раздумий.', optionA: { text: 'Медитировать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100), stress: 0 }, log: '🧘 Душа обрела мир. На час вы забыли о бедности.' }) }, optionB: { text: 'Собрать вещи нищих.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.3 ? state.money + 100 : state.money + 20 }, log: '💼 Нашли немного денег под скамьей.' }) } },
    { id: 'movie_premiere', name: '🎬 Киноленты на стене', description: 'На стене проецируется фильм для бездомных. Можно посмотреть.', optionA: { text: 'Смотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '🎬 Вы забыли обо всем на 2 часа. Кино спасает жизни.' }) }, optionB: { text: 'Помочь раздавать попкорн.', execute: (state: GameState) => ({ newState: { money: state.money + 20, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🍿 +$20 за помощь!' }) } },
    { id: 'old_clothes', name: '👔 Мешок старой одежды', description: 'Волонтер дает вам целый мешок старой (но чистой) одежды.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { hygiene: 80, motivation: clamp(state.motivation + 10, 0, 100) }, log: '👔 У вас есть несколько комплектов чистой одежды!' }) }, optionB: { text: 'Предложить другому.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '👔 Вы помогли, и это чувство - лучше любых вещей.' }) } },
    { id: 'dream_job_interview', name: '💼 Интервью на мечту', description: 'Парень говорит что ищет работников и готов взять кого угодно. Звучит слишком хорошо.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { hasJob: Math.random() < 0.4, money: Math.random() < 0.4 ? state.money + 200 : state.money }, log: Math.random() < 0.4 ? '💼 Вы устроились на работу! +$200!' : '💼 Разводилово. Никакой работы.' }) }, optionB: { text: 'Не доверять.', execute: (state: GameState) => ({ newState: {}, log: '💼 Ваши инстинкты вас спасли.' }) } },
    { id: 'sports_games', name: '⚽ Уличные спортивные игры', description: 'Ребята играют в футбол. Нужен еще один игрок.', optionA: { text: 'Играть.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 5, 0, 100), motivation: clamp(state.motivation + 15, 0, 100) }, log: '⚽ Игра помогла забыть о проблемах. +5 здоровья, +15 мотивация!' }) }, optionB: { text: 'Попросить денег на сидения.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.3 ? state.money + 30 : state.money + 5 }, log: '⚽ Болельщики щедры!' }) } },
    { id: 'mushroom_finding', name: '🍄 Сбор грибов', description: 'В парке вы видите много грибов. Можно собрать для еды или продажи.', optionA: { text: 'Собрать для еды.', execute: (state: GameState) => ({ newState: { hunger: 100, hygiene: clamp(state.hygiene - 10, 0, 100) }, log: '🍄 Грибы готовим простым способом. Вкусно!' }) }, optionB: { text: 'Продать туристам.', execute: (state: GameState) => ({ newState: { money: state.money + 80, motivation: clamp(state.motivation + 5, 0, 100) }, log: '🍄 Туристы любят лесные грибы! +$80!' }) } },
    { id: 'basement_discovery', name: '🏚️ Подземелье', description: 'Вы нашли заброшенный подвал со старыми вещами.', optionA: { text: 'Обустроить жилье.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 10, 0, 100), motivation: clamp(state.motivation + 20, 0, 100) }, log: '🏚️ У вас есть своё место! Мотивация растет.' }) }, optionB: { text: 'Продать вещи.', execute: (state: GameState) => ({ newState: { money: state.money + 200 }, log: '💰 Старые вещи приносят хорошие деньги! +$200!' }) } },
    { id: 'zoo_visit', name: '🦁 Посещение зоопарка', description: 'Животные помогают людям забыть о печали. Вход свободный для нуждающихся.', optionA: { text: 'Посетить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '🦁 Животные дарят радость. Хотя бы на день.' }) }, optionB: { text: 'Работать там.', execute: (state: GameState) => ({ newState: { money: state.money + 70, motivation: clamp(state.motivation + 5, 0, 100) }, log: '🦁 Помощь ухоживать за животными. +$70!' }) } },
    { id: 'found_phone', name: '📱 Потеря телефона', description: 'Вы нашли выключенный смартфон. Может включить?', optionA: { text: 'Включить и вернуть владельцу.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.6 ? state.money + 100 : state.money + 20, motivation: clamp(state.motivation + 10, 0, 100) }, log: '📱 Владелец благодарен! +$20-100!' }) }, optionB: { text: 'Продать.', execute: (state: GameState) => ({ newState: { money: state.money + 300 }, log: '📱 +$300! Никто не узнает...' }) } },
    { id: 'library_card', name: '📚 Библиотечный билет', description: 'Библиотекарь предлагает вам бесплатный билет в библиотеку.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 20 }, motivation: clamp(state.motivation + 10, 0, 100) }, log: '📚 У вас есть место, где можно читать и учиться!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '📚 Вы не видите смысла в книгах, когда нужно выжить.' }) } },
    { id: 'concert_ticket', name: '🎤 Концертный билет', description: 'Кто-то выбросил билет на концерт рока. Можно пойти!', optionA: { text: 'Пойти на концерт.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100) }, log: '🎤 Рок-музыка выносит вас за пределы реальности! Лучший день в месяц!' }) }, optionB: { text: 'Продать билет.', execute: (state: GameState) => ({ newState: { money: state.money + 50 }, log: '💰 +$50! Кто-то будет благодарен.' }) } },
    { id: 'lottery_win_small', name: '🎲 Малый выигрыш в лотерею', description: 'Вы купили билет и выиграли!', optionA: { text: 'Экономить выигрыш.', execute: (state: GameState) => ({ newState: { money: state.money + 200, motivation: clamp(state.motivation + 15, 0, 100) }, log: '🎲 +$200! Это даст вам неделю спокойствия.' }) }, optionB: { text: 'Потратить на удовольствия.', execute: (state: GameState) => ({ newState: { money: state.money + 200, motivation: clamp(state.motivation + 25, 0, 100), hunger: 100 }, log: '🎲 +$200! Вы пьете хороший кофе и ешьте нормально день!' }) } },
    { id: 'car_wash_job', name: '🧼 Работа мойщика машин', description: 'Хозяин автомойки ищет человека на день.', optionA: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 150, health: clamp(state.health - 10, 0, 100) }, log: '🧼 День тяжёлого труда. +$150, но спина болит.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🧼 Слишком тяжело.' }) } },
    { id: 'tourist_scam', name: '🌍 Туристический обман', description: 'Туристы ищут "аутентичный опыт". Можно обманул их.', optionA: { text: 'Помочь им найти хорошие места.', execute: (state: GameState) => ({ newState: { money: state.money + 50, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🌍 Туристы благодарны и дали чаевые. +$50!' }) }, optionB: { text: 'Обманул их.', execute: (state: GameState) => { const caught = Math.random() < 0.3; return { newState: { money: state.money + (caught ? -50 : 200), policeAttention: state.policeAttention + (caught ? 3 : 0) }, log: caught ? '🚓 ПОЛИЦИЯ! Потеряли $50!' : '💰 +$200 на "гидстве"!' } } },
    { id: 'blood_donation_center', name: '🩸 Центр крови', description: 'Врачи ищут доноров. Платят хорошо.', optionA: { text: 'Сдать кровь.', execute: (state: GameState) => ({ newState: { health: clamp(state.health - 15, 0, 100), money: state.money + 250 }, log: '🩸 Вы помогли и получили +$250!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🩸 Вы боитесь иголок.' }) } },
    { id: 'street_musician_jam', name: '🎸 Музыкальная jam-сессия', description: 'Музыканты играют на улице и приглашают вас присоединиться.', optionA: { text: 'Играть вместе.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 15 }, money: Math.random() < 0.5 ? state.money + 80 : state.money + 30, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎸 Вы нашли свою нишу! +$30-80 и +15 харизма!' }) }, optionB: { text: 'Слушать и просить денег.', execute: (state: GameState) => ({ newState: { money: state.money + (10 + Math.random() * 30) }, log: '💰 Щедрые слушатели! +$10-40!' }) } },
    { id: 'homeless_party', name: '🎉 Вечеринка бомжей', description: 'Товарищи собирают вечеринку на краю города. Есть еда и пиво.', optionA: { text: 'Пойти.', execute: (state: GameState) => ({ newState: { hunger: 100, motivation: clamp(state.motivation + 20, 0, 100), health: clamp(state.health - 10, 0, 100) }, log: '🎉 Вечеринка дарит радость, но нужно быть осторожнее.' }) }, optionB: { text: 'Остаться дома.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: '😔 Одиночество давит.' }) } },
    { id: 'free_wifi_spot', name: '📡 Бесплатный Wi-Fi', description: 'Вы нашли кофейню с бесплатным Wi-Fi и розетками.', optionA: { text: 'Зайти и посидеть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '📡 Вы подключились к миру и заметили что к вам не так плохо относятся.' }) }, optionB: { text: 'Попросить работу.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.4 ? state.money + 100 : state.money, motivation: clamp(state.motivation + (Math.random() < 0.4 ? 20 : -10), 0, 100) }, log: Math.random() < 0.4 ? '💼 Нашли работу за компьютером! +$100!' : '❌ Отказали.' }) } },
    { id: 'river_swimming', name: '🏊 Купание в реке', description: 'Летний день. Река манит прохладой.', optionA: { text: 'Искупаться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 15, 0, 100), hygiene: 100, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🏊 Чистая вода и солнце исцеляют!' }) }, optionB: { text: 'Перейти вброд.', execute: (state: GameState) => ({ newState: { hygiene: clamp(state.hygiene + 20, 0, 100), health: clamp(state.health - 5, 0, 100) }, log: '🌊 Хотя бы ноги помыли.' }) } },
    { id: 'antique_finding', name: '🖼️ Находка антиквариата', description: 'На свалке вы нашли красивую старинную вещь.', optionA: { text: 'Продать.', execute: (state: GameState) => ({ newState: { money: state.money + 300 }, log: '🖼️ Антиквар дал $300 за редкость!' }) }, optionB: { text: 'Оставить себе.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '🖼️ Красота спасает. Вы смотрите на неё каждый вечер.' }) } },
    { id: 'fake_news', name: '📰 Слухи', description: 'Кто-то говорит что правительство дает деньги бездомным.', optionA: { text: 'Проверить.', execute: (state: GameState) => ({ newState: {}, log: '📰 Слухи - сплошная ложь.' }) }, optionB: { text: 'Поверить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '😔 Разочарование.' }) } },
    { id: 'garden_work_job', name: '🌿 Работа в саду', description: 'Хозяйка дома ищет помощника в саду.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: state.money + 100, health: clamp(state.health - 5, 0, 100) }, log: '🌿 День в саду. +$100, но спина устала.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🌿 Слишком тяжело для вас.' }) } },
    { id: 'tattoo_artist', name: '🎨 Татуировщик', description: 'Уличный художник делает татуировки. Хочет сделать вам одну бесплатно.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 10 }, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎨 +10 харизма! Новая татуировка выглядит крутой.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎨 Лучше не рисковать.' }) } },
    { id: 'street_photography', name: '📸 Уличный фотограф', description: 'Фотограф ищет "интересные лица" для проекта.', optionA: { text: 'Согласиться на фото.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.5 ? state.money + 100 : state.money + 20, motivation: clamp(state.motivation + 10, 0, 100) }, log: '📸 +$20-100! Ваше лицо будет в фотопроекте.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '📸 Приватность важнее денег.' }) } },
    { id: 'cooking_lesson', name: '👨‍🍳 Кулинарный урок', description: 'Местный шеф предлагает учить вас готовить за еду.', optionA: { text: 'Учиться.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 15 }, hunger: 100, motivation: clamp(state.motivation + 15, 0, 100) }, log: '👨‍🍳 Вы учитесь готовить. +15 интеллект и полный желудок!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '👨‍🍳 Обучение не для вас.' }) } },
    { id: 'e1', name: '🎪 Цирк', description: 'Приезжает цирк! Можно посмотреть представление.', optionA: { text: 'Посмотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100) }, log: '🎪 Чудесные акробаты и клоуны!' }) }, optionB: { text: 'Работать ассистентом.', execute: (state: GameState) => ({ newState: { money: state.money + 100, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎪 +$100 за помощь!' }) } },
    { id: 'e2', name: '🌺 Цветочный парк', description: 'Парк весь в цветах. Красота спасает.', optionA: { text: 'Прогуляться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '🌺 Природа исцеляет!' }) }, optionB: { text: 'Собрать цветы на продажу.', execute: (state: GameState) => ({ newState: { money: state.money + 60 }, log: '💐 +$60 за букеты!' }) } },
    { id: 'e3', name: '⛵ Речной причал', description: 'На причале рыбаки готовят лодку. Можно помочь.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { money: state.money + 90, health: clamp(state.health - 5, 0, 100) }, log: '⛵ +$90! Рыбаки благодарны!' }) }, optionB: { text: 'Просто смотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '⛵ Спокойствие реки лечит.' }) } },
    { id: 'e4', name: '🎭 Театральное представление', description: 'Бесплатный спектакль для нуждающихся.', optionA: { text: 'Посмотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 30, 0, 100) }, log: '🎭 Забыли про беды на 3 часа!' }) }, optionB: { text: 'Не интересно.', execute: (state: GameState) => ({ newState: {}, log: '🎭 Культура - не ваше.' }) } },
    { id: 'e5', name: '🍎 Фруктовая ярмарка', description: 'На ярмарке дешевые фрукты.', optionA: { text: 'Купить.', execute: (state: GameState) => ({ newState: { money: clamp(state.money - 30, 0, state.money), hunger: 100 }, log: '🍎 -$30 но полный желудок!' }) }, optionB: { text: 'Попросить остатки.', execute: (state: GameState) => ({ newState: { hunger: clamp(state.hunger + 40, 0, 100) }, log: '🍎 Продавцы дали испорченные фрукты, но съедобные.' }) } },
    { id: 'e6', name: '🔧 Работа в мастерской', description: 'Старик в мастерской ищет помощника.', optionA: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 110, motivation: clamp(state.motivation + 5, 0, 100) }, log: '🔧 +$110 за день работы!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🔧 Слишком сложно.' }) } },
    { id: 'e7', name: '🎨 Поиск строймусора', description: 'На стройке много остатков. Может найти что-то полезное.', optionA: { text: 'Поискать.', execute: (state: GameState) => ({ newState: { money: state.money + (40 + Math.random() * 60), health: clamp(state.health - 10, 0, 100) }, log: '🎨 Нашли старые вещи! +$40-100!' }) }, optionB: { text: 'Слишком опасно.', execute: (state: GameState) => ({ newState: {}, log: '🎨 Правильное решение.' }) } },
    { id: 'e8', name: '🍕 Пиццерия', description: 'Управляющий пиццерии покупает у бомжей информацию о конкурентах.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: state.money + 100, motivation: clamp(state.motivation - 10, 0, 100) }, log: '🍕 +$100 но моральная амбивалентность...' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 5, 0, 100) }, log: '🍕 Вы остались честны.' }) } },
    { id: 'e9', name: '⚽ Просмотр матча', description: 'На стадионе бесплатный матч для нуждающихся.', optionA: { text: 'Смотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '⚽ Драма игры отвлекает от жизни!' }) }, optionB: { text: 'Попросить еду у болельщиков.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.5 ? state.money + 50 : state.money + 10 }, log: '⚽ Болельщики щедры!' }) } },
    { id: 'e10', name: '📚 Книжный базар', description: 'Старые книги отдают бесплатно.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 10 }, motivation: clamp(state.motivation + 15, 0, 100) }, log: '📚 +10 интеллект! Новый мир знаний.' }) }, optionB: { text: 'Не нужны книги.', execute: (state: GameState) => ({ newState: {}, log: '📚 Не время для чтения.' }) } },
    { id: 'e11', name: '🌙 Ночная смена охраны', description: 'Охранник ищет подменного на ночь.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: state.money + 200, health: clamp(state.health - 20, 0, 100) }, log: '🌙 +$200 но очень устали!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 5, 0, 100) }, log: '🌙 Слишком опасно.' }) } },
    { id: 'e12', name: '🎁 Новогодние подарки', description: 'Волонтеры раздают подарки бездомным.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100), hunger: 100 }, log: '🎁 Конфеты, чай, теплые носки!' }) }, optionB: { text: 'Отказаться в пользу других.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎁 Ваша доброта примечательна.' }) } },
    { id: 'e13', name: '🏃 Марафон', description: 'Спортсмены бегут марафон. Можно работать волонтером.', optionA: { text: 'Работать волонтером.', execute: (state: GameState) => ({ newState: { money: state.money + 75, motivation: clamp(state.motivation + 15, 0, 100) }, log: '🏃 +$75! Спасибо волонтерам!' }) }, optionB: { text: 'Просто смотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '🏃 Люди вдохновляют!' }) } },
    { id: 'e14', name: '🔬 Исследование', description: 'Студенты ищут добровольцев для исследования.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: state.money + 150, health: clamp(state.health - 10, 0, 100) }, log: '🔬 +$150 за участие в науке!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🔬 Лучше не рисковать.' }) } },
    { id: 'e15', name: '🎬 Киносъемки', description: 'Режиссер ищет "натуральных" актеров из бомжей.', optionA: { text: 'Сняться.', execute: (state: GameState) => ({ newState: { money: state.money + 300, motivation: clamp(state.motivation + 10, 0, 100), charisma: { ...state.charisma, xp: state.charisma.xp + 20 } }, log: '🎬 +$300 и почувствовали себя звездой!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎬 Приватность дороже.' }) } },
    { id: 'e16', name: '🍜 Уличная еда', description: 'Волонтеры раздают горячую еду каждый день в одном месте.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { hunger: 100, health: clamp(state.health + 10, 0, 100) }, log: '🍜 +10 здоровья! Суп горячий.' }) }, optionB: { text: 'Пройти дальше.', execute: (state: GameState) => ({ newState: {}, log: '🍜 Может быть, завтра.' }) } },
    { id: 'e17', name: '🛠️ Ремонт палаток', description: 'Волонтеры помогают чинить старые палатки для приюта.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100), money: state.money + 50 }, log: '🛠️ +$50 за помощь!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🛠️ Слишком сложно.' }) } },
    { id: 'e18', name: '🎓 Бесплатные курсы', description: 'Волонтеры учат бездомных компьютерным навыкам.', optionA: { text: 'Учиться.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 25 }, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎓 +25 интеллект! Возможность новой работы!' }) }, optionB: { text: 'Не нужны навыки.', execute: (state: GameState) => ({ newState: {}, log: '🎓 Слишком для меня.' }) } },
    { id: 'e19', name: '🌻 Парк природы', description: 'Люди собирают мед и цветы. Можно помочь.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { money: state.money + 80, health: clamp(state.health + 10, 0, 100) }, log: '🌻 +$80! Природа исцелила вас.' }) }, optionB: { text: 'Просто прогуляться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 12, 0, 100) }, log: '🌻 Время наедине с природой.' }) } },
    { id: 'e20', name: '🎪 Уличные артисты', description: 'Артисты ищут партнеров для номеров.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 15 }, money: state.money + 90, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎪 +$90 и нашли призвание!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎪 Не артист.' }) } },
    { id: 'e21', name: '🏥 Медицинский осмотр', description: 'Врачи делают бесплатные осмотры.', optionA: { text: 'Обследоваться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 25, 0, 100) }, log: '🏥 +25 здоровья!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🏥 Боятся врачей.' }) } },
    { id: 'e22', name: '🚴 Велосипедный тур', description: 'Велосипедисты берут одного для прогулки.', optionA: { text: 'Пойти.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 15, 0, 100), motivation: clamp(state.motivation + 20, 0, 100) }, log: '🚴 Свобода на колесах!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🚴 Слишком устал.' }) } },
    { id: 'e23', name: '🌐 Интернет кафе', description: 'В кафе дают час интернета нуждающимся.', optionA: { text: 'Включить ноутбук.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '🌐 Снова в сети! Может найти работу.' }) }, optionB: { text: 'Пройти мимо.', execute: (state: GameState) => ({ newState: {}, log: '🌐 Интернет не нужен.' }) } },
    { id: 'e24', name: '🎸 Гитара', description: 'Музыкант дает урок гитары.', optionA: { text: 'Учиться.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 20 }, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎸 Музыка входит в душу!' }) }, optionB: { text: 'Просто слушать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎸 Мелодия успокаивает.' }) } },
    { id: 'e25', name: '🏕️ Лагерь', description: 'Организуют лагерь для восстановления бездомных.', optionA: { text: 'Пойти в лагерь.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 30, 0, 100), motivation: clamp(state.motivation + 25, 0, 100) }, log: '🏕️ Месяц в лагере спасет вас!' }) }, optionB: { text: 'Остаться в городе.', execute: (state: GameState) => ({ newState: {}, log: '🏕️ Города ближе.' }) } },
    { id: 'e26', name: '🌊 Бассейн', description: 'Бесплатный день в бассейне для нуждающихся.', optionA: { text: 'Плавать.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 20, 0, 100), hygiene: 100 }, log: '🌊 +20 здоровья! Чистый и здоровый!' }) }, optionB: { text: 'Не уметь плавать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 5, 0, 100) }, log: '🌊 Слишком стыдно.' }) } },
    { id: 'e27', name: '💼 Консультация карьеры', description: 'Бизнесмен консультирует бездомных о поиске работы.', optionA: { text: 'Проконсультироваться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100), intelligence: { ...state.intelligence, xp: state.intelligence.xp + 15 } }, log: '💼 Новый взгляд на будущее!' }) }, optionB: { text: 'Не верить.', execute: (state: GameState) => ({ newState: {}, log: '💼 Все врут.' }) } },
    { id: 'e28', name: '🎨 Выставка', description: 'Выставка искусства бездомных.', optionA: { text: 'Посмотреть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎨 Вы видели произведение бомжа!' }) }, optionB: { text: 'Выставить свои работы.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 10 }, motivation: clamp(state.motivation + 25, 0, 100) }, log: '🎨 Ваш плакат повесили на выставку!' }) } },
    { id: 'e29', name: '🌙 Ночлег в приюте', description: 'Теплое место и горячая еда ждут вас в приюте.', optionA: { text: 'Пойти.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 20, 0, 100), hunger: 100 }, log: '🌙 Теплая постель и горячий обед!' }) }, optionB: { text: 'Остаться на улице.', execute: (state: GameState) => ({ newState: { health: clamp(state.health - 10, 0, 100) }, log: '🌙 Холодная ночь...' }) } },
    { id: 'e30', name: '📱 Смартфон', description: 'Благотворитель раздает старые смартфоны.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '📱 Теперь в сети!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '📱 Не нужен.' }) } },
    { id: 'e31', name: '🎓 Помощь с документами', description: 'Волонтер помогает оформить бумаги для работы.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 30, 0, 100), hasJob: Math.random() < 0.3 }, log: '🎓 Путь к нормальной жизни начинается!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎓 Слишком сложно.' }) } },
    { id: 'e32', name: '🍰 Пекарня', description: 'Пекарь раздает вчерашний хлеб.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { hunger: clamp(state.hunger + 50, 0, 100), money: Math.random() < 0.3 ? state.money + 30 : state.money }, log: '🍰 Хлеб еще свежий!' }) }, optionB: { text: 'Попросить работу.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.4 ? state.money + 100 : state.money }, log: Math.random() < 0.4 ? '🍰 +$100 за работу!' : '🍰 Позвонят завтра.' }) } },
    { id: 'e33', name: '🚌 Автобус', description: 'Бесплатный проезд для нуждающихся.', optionA: { text: 'Ехать в другой район.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.5 ? state.money + 100 : state.money }, log: '🚌 Новый район = новые возможности!' }) }, optionB: { text: 'Остаться здесь.', execute: (state: GameState) => ({ newState: {}, log: '🚌 Привык к этому месту.' }) } },
    { id: 'e34', name: '💇 Парикмахерская', description: 'Бесплатная стрижка для бездомных.', optionA: { text: 'Стричься.', execute: (state: GameState) => ({ newState: { hygiene: 100, motivation: clamp(state.motivation + 20, 0, 100) }, log: '💇 Выглядите как человек!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '💇 Волосы - мой стиль.' }) } },
    { id: 'e35', name: '🏋️ Спортзал', description: 'Спортсмены берут добровольцев для обучения.', optionA: { text: 'Тренироваться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 20, 0, 100), dexterity: { ...state.dexterity, xp: state.dexterity.xp + 15 } }, log: '🏋️ +20 здоровья! +15 ловкость!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🏋️ Слишком сложно.' }) } },
    { id: 'e36', name: '🎪 Цветочные горшки', description: 'Люди продают цветочные горшки на улице.', optionA: { text: 'Помочь продавать.', execute: (state: GameState) => ({ newState: { money: state.money + 70, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎪 +$70! Цветы радуют людей.' }) }, optionB: { text: 'Пройти мимо.', execute: (state: GameState) => ({ newState: {}, log: '🎪 Не интересно.' }) } },
    { id: 'e37', name: '📚 Дарение Книг', description: 'Богатая пожилая дама раздает классическую литературу.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 20 }, motivation: clamp(state.motivation + 15, 0, 100) }, log: '📚 Классика спасает!' }) }, optionB: { text: 'Спросить денег.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.7 ? state.money + 50 : state.money }, log: Math.random() < 0.7 ? '💰 +$50!' : '😠 Рассердилась.' }) } },
    { id: 'e38', name: '🎬 Кинопроизводство', description: 'Режиссер ищет "реальных" людей для фильма.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: state.money + 500, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎬 +$500! Вы звезда!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎬 Слишком странно.' }) } },
    { id: 'e39', name: '🌟 Звезда', description: 'Ночь звезд. Красиво и вдохновляющее.', optionA: { text: 'Наблюдать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100) }, log: '🌟 Красота космоса!' }) }, optionB: { text: 'Заснуть под звездами.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 10, 0, 100) }, log: '🌟 Хороший сон.' }) } },
    { id: 'e40', name: '🎁 Благотворительность', description: 'Праздник и раздача подарков.', optionA: { text: 'Получить подарок.', execute: (state: GameState) => ({ newState: { hunger: 100, motivation: clamp(state.motivation + 30, 0, 100) }, log: '🎁 Новые вещи и надежда!' }) }, optionB: { text: 'Помочь раздавать подарки.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 35, 0, 100), money: state.money + 100 }, log: '🎁 +$100! +35 мотивация!' }) } },
    { id: 'e41', name: '🎯 Стрельба', description: 'Клуб стрелков ищет волонтеров.', optionA: { text: 'Попробовать.', execute: (state: GameState) => ({ newState: { dexterity: { ...state.dexterity, xp: state.dexterity.xp + 20 }, money: state.money + 80 }, log: '🎯 +$80! +20 ловкость!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎯 Слишком опасно.' }) } },
    { id: 'e42', name: '🎵 Караоке', description: 'Бесплатное ночное караоке для бездомных.', optionA: { text: 'Петь.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 15 }, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎵 Вы пели всю ночь!' }) }, optionB: { text: 'Слушать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '🎵 Голоса других вдохновляют.' }) } },
    { id: 'e43', name: '🍱 Суши', description: 'Суши-ресторан раздает бесплатно устаревший товар.', optionA: { text: 'Есть.', execute: (state: GameState) => ({ newState: { hunger: 100, motivation: clamp(state.motivation + 10, 0, 100) }, log: '🍱 Суши! Лучший день месяца!' }) }, optionB: { text: 'Приберечь для друга.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100), factionRelations: { ...state.factionRelations, vagrants: Math.min(100, state.factionRelations.vagrants + 10) } }, log: '🍱 +10 репутация!' }) } },
    { id: 'e44', name: '🌳 Лесопосадки', description: 'Экологи ищут волонтеров для посадки деревьев.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 10, 0, 100), money: state.money + 100 }, log: '🌳 +$100! Деревья спасены!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🌳 Слишком сложно.' }) } },
    { id: 'e45', name: '💻 IT курсы', description: 'Компания обучает программированию бездомных.', optionA: { text: 'Учиться.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 30 }, motivation: clamp(state.motivation + 25, 0, 100) }, log: '💻 +30 интеллект! Будущее в ваших руках!' }) }, optionB: { text: 'Слишком сложно.', execute: (state: GameState) => ({ newState: {}, log: '💻 Не для меня.' }) } },
    { id: 'e46', name: '🏊 Пляж', description: 'Поездка на пляж для восстановления.', optionA: { text: 'Ехать.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 25, 0, 100), hygiene: 100, motivation: clamp(state.motivation + 30, 0, 100) }, log: '🏊 День на пляже спасает жизнь!' }) }, optionB: { text: 'Остаться.', execute: (state: GameState) => ({ newState: {}, log: '🏊 Боюсь воды.' }) } },
    { id: 'e47', name: '🎪 Новогодний праздник', description: 'Праздник и елка для бездомных.', optionA: { text: 'Праздновать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 40, 0, 100), hunger: 100 }, log: '🎪 Лучший новый год в жизни!' }) }, optionB: { text: 'Не хочется.', execute: (state: GameState) => ({ newState: {}, log: '🎪 Слишком грустно.' }) } },
    { id: 'e48', name: '📖 Писатель', description: 'Писатель записывает истории бездомных.', optionA: { text: 'Рассказать историю.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100), charisma: { ...state.charisma, xp: state.charisma.xp + 10 } }, log: '📖 Вашу историю услышат люди!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '📖 Слишком личное.' }) } },
    { id: 'e49', name: '🚗 Водитель', description: 'Водитель ищет волонтера для помощи.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { money: state.money + 120, health: clamp(state.health - 10, 0, 100) }, log: '🚗 +$120! Но спина болит.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🚗 Слишком тяжело.' }) } },
    { id: 'e50', name: '🎨 Художник', description: 'Художник ищет моделей для картины.', optionA: { text: 'Позировать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100), money: state.money + 100 }, log: '🎨 +$100! Вы увидели себя на картине!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎨 Не буду выглядеть глупо.' }) } },
    { id: 'e51', name: '🎁 Дом престарелых', description: 'Помочь пожилым людям.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100), money: state.money + 100 }, log: '🎁 +$100! Добро спасает.' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '🎁 Совесть мучает.' }) } },
    { id: 'e52', name: '🏅 Стажировка', description: 'Программа стажировки для восстановления.', optionA: { text: 'Участвовать.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 20 }, motivation: clamp(state.motivation + 25, 0, 100), hasJob: Math.random() < 0.2 }, log: '🏅 Возможность новой жизни!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🏅 Слишком сложно.' }) } },
    { id: 'e53', name: '🌸 Парк весной', description: 'Парк во всей красе. Множество возможностей.', optionA: { text: 'Прогуляться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100), health: clamp(state.health + 10, 0, 100) }, log: '🌸 Весна - время перемен!' }) }, optionB: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 60 }, log: '🌸 +$60 за работу!' }) } },
    { id: 'e54', name: '🎭 Театральная школа', description: 'Театральная школа берет бездомных на обучение.', optionA: { text: 'Учиться.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 25 }, motivation: clamp(state.motivation + 25, 0, 100) }, log: '🎭 +25 харизма! Актерское мастерство!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🎭 Не актер.' }) } },
    { id: 'e55', name: '💪 Тренер', description: 'Тренер ищет спортсменов из бездомных.', optionA: { text: 'Тренироваться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 20, 0, 100), dexterity: { ...state.dexterity, xp: state.dexterity.xp + 20 }, motivation: clamp(state.motivation + 15, 0, 100) }, log: '💪 +20 здоровья, +20 ловкость!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '💪 Слишком устал.' }) } },
    { id: 'e56', name: '🎸 Рок концерт', description: 'Бесплатный рок концерт для всех.', optionA: { text: 'Слушать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100) }, log: '🎸 Рок спасает!' }) }, optionB: { text: 'Не люблю рок.', execute: (state: GameState) => ({ newState: {}, log: '🎸 Слишком громко.' }) } },
    { id: 'e57', name: '🍫 Шоколадная фабрика', description: 'На фабрике раздают бракованный шоколад.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { hunger: clamp(state.hunger + 30, 0, 100), motivation: clamp(state.motivation + 10, 0, 100) }, log: '🍫 Сладкое счастье!' }) }, optionB: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 150 }, log: '🍫 +$150 за один день!' }) } },
    { id: 'e58', name: '🚀 Мечта', description: 'Волонтер помогает воплощать мечты бездомных.', optionA: { text: 'Рассказать мечту.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 30, 0, 100) }, log: '🚀 Мечты реальны!' }) }, optionB: { text: 'Не верить в мечты.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '🚀 Грустно.' }) } },
    { id: 'e59', name: '🏆 Чемпионат', description: 'Чемпионат по любительскому спорту.', optionA: { text: 'Участвовать.', execute: (state: GameState) => { const win = Math.random() < 0.3; return { newState: { money: state.money + (win ? 500 : 100), motivation: clamp(state.motivation + 25, 0, 100) }, log: win ? '🏆 ВЫ ЧЕМПИОН!' : '🏆 +$100 за участие!' } } }, optionB: { text: 'Не уверен в силах.', execute: (state: GameState) => ({ newState: {}, log: '🏆 Может, когда-нибудь.' }) } },
    { id: 'e60', name: '🌈 Радуга', description: 'После дождя радуга над городом.', optionA: { text: 'Любоваться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '🌈 Красота дарует надежду!' }) }, optionB: { text: 'Поискать клад.', execute: (state: GameState) => ({ newState: { money: Math.random() < 0.2 ? state.money + 200 : state.money + 20 }, log: '🌈 +$20-200!' }) } },
    { id: 'e61', name: '🎪 Карнавал', description: 'Карнавал в городе! Развлечения для всех.', optionA: { text: 'Развлекаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 30, 0, 100) }, log: '🎪 Веселье спасает!' }) }, optionB: { text: 'Работать волонтером.', execute: (state: GameState) => ({ newState: { money: state.money + 200, motivation: clamp(state.motivation + 15, 0, 100) }, log: '🎪 +$200!' }) } },
    { id: 'e62', name: '🔬 Наука', description: 'Исследование помогает осознать величие.', optionA: { text: 'Участвовать.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 20 }, money: state.money + 200 }, log: '🔬 +$200! +20 интеллект!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🔬 Не для меня.' }) } },
    { id: 'e63', name: '🌟 Звезда кино', description: 'Режиссер замечает вас и предлагает роль.', optionA: { text: 'Согласиться.', execute: (state: GameState) => ({ newState: { money: state.money + 1000, motivation: clamp(state.motivation + 30, 0, 100), hasJob: true }, log: '🌟 +$1000! Вы звезда кино!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🌟 Слишком странно.' }) } },
    { id: 'e64', name: '💎 Драгоценности', description: 'На свалке нашли старые драгоценности.', optionA: { text: 'Продать.', execute: (state: GameState) => ({ newState: { money: state.money + 2000 }, log: '💎 +$2000!' }) }, optionB: { text: 'Оставить себе.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '💎 Красиво.' }) } },
    { id: 'e65', name: '🎯 Цель', description: 'Жизнь меняется когда у вас есть цель.', optionA: { text: 'Поставить цель.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 40, 0, 100) }, log: '🎯 Жизнь имеет смысл!' }) }, optionB: { text: 'Жить днем.', execute: (state: GameState) => ({ newState: {}, log: '🎯 Нет цели, нет проблем.' }) } },
    { id: 'e66', name: '🏅 Справедливость', description: 'Вы помогли справедливости восторжествовать.', optionA: { text: 'Помочь.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 25, 0, 100), money: state.money + 300 }, log: '🏅 +$300! Справедливость торжествует!' }) }, optionB: { text: 'Не вмешиваться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 15, 0, 100) }, log: '🏅 Совесть болит.' }) } },
    { id: 'e67', name: '🌍 Путешествие', description: 'Есть возможность путешествовать.', optionA: { text: 'Отправиться.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 15, 0, 100), motivation: clamp(state.motivation + 30, 0, 100) }, log: '🌍 Новые миры! Новая жизнь!' }) }, optionB: { text: 'Остаться дома.', execute: (state: GameState) => ({ newState: {}, log: '🌍 Боюсь перемен.' }) } },
    { id: 'e68', name: '💝 Любовь', description: 'Вы встретили человека, который любит вас!', optionA: { text: 'Отдать сердце.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 50, 0, 100), health: clamp(state.health + 20, 0, 100) }, log: '💝 Любовь спасает жизни!' }) }, optionB: { text: 'Не верить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '💝 Не заслуживаю.' }) } },
    { id: 'e69', name: '🏠 Дом', description: 'Дом ждет вас! Теплое место для жизни.', optionA: { text: 'Переехать.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 30, 0, 100), motivation: clamp(state.motivation + 50, 0, 100), hasApartment: true }, log: '🏠 У ВАС ЕСТЬ ДОМ!' }) }, optionB: { text: 'Остаться на улице.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 30, 0, 100) }, log: '🏠 Привык к уличе.' }) } },
    { id: 'e70', name: '⭐ Надежда', description: 'Всегда есть надежда на лучшее будущее.', optionA: { text: 'Верить в надежду.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 50, 0, 100) }, log: '⭐ Завтра будет лучше!' }) }, optionB: { text: 'Сдаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 50, 0, 100) }, log: '⭐ Конец.' }) } },
    { id: 'e71', name: '🎯 Успех', description: 'Вы можете достичь успеха!', optionA: { text: 'Верить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 30, 0, 100) }, log: '🎯 Успех близко!' }) }, optionB: { text: 'Нет шансов.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '🎯 Поражение.' }) } },
    { id: 'e72', name: '💰 Богатство', description: 'Люди богатеют из ничего.', optionA: { text: 'Искать возможность.', execute: (state: GameState) => ({ newState: { money: state.money + 500 }, log: '💰 +$500 неожиданно!' }) }, optionB: { text: 'Довольствоваться малым.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '💰 Скромность - добродетель.' }) } },
    { id: 'e73', name: '🎓 Образование', description: 'Образование - ключ к успеху.', optionA: { text: 'Учиться.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 25 }, motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎓 +25 интеллект!' }) }, optionB: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 150 }, log: '💼 +$150!' }) } },
    { id: 'e74', name: '🌟 Звездный момент', description: 'Ваш звездный момент!', optionA: { text: 'Использовать.', execute: (state: GameState) => ({ newState: { money: state.money + 1000, hasJob: true }, log: '🌟 Вы изменили жизнь!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: {}, log: '🌟 Упущенный момент.' }) } },
    { id: 'e75', name: '🏆 Победа', description: 'Вы можете победить!', optionA: { text: 'Бороться.', execute: (state: GameState) => ({ newState: { dexterity: { ...state.dexterity, xp: state.dexterity.xp + 30 }, motivation: clamp(state.motivation + 25, 0, 100) }, log: '🏆 Победа!' }) }, optionB: { text: 'Сдаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 30, 0, 100) }, log: '🏆 Поражение.' }) } },
    { id: 'e76', name: '🎪 Веселье', description: 'Жизнь - это веселье!', optionA: { text: 'Праздновать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 40, 0, 100) }, log: '🎪 Жизнь прекрасна!' }) }, optionB: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 100 }, log: '💼 Деньги важнее.' }) } },
    { id: 'e77', name: '💡 Идея', description: 'У вас есть отличная идея!', optionA: { text: 'Воплотить.', execute: (state: GameState) => ({ newState: { intelligence: { ...state.intelligence, xp: state.intelligence.xp + 20 }, money: state.money + 500 }, log: '💡 +$500! Идея работает!' }) }, optionB: { text: 'Забыть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '💡 Потеря.' }) } },
    { id: 'e78', name: '🌈 Чудо', description: 'Чудо произойдет!', optionA: { text: 'Верить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 35, 0, 100), money: Math.random() < 0.5 ? state.money + 300 : state.money }, log: '🌈 Чудо случилось!' }) }, optionB: { text: 'Не верить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 15, 0, 100) }, log: '🌈 Скепсис.' }) } },
    { id: 'e79', name: '🚀 Полет', description: 'Вы можете летать выше!', optionA: { text: 'Летать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 50, 0, 100) }, log: '🚀 В небо!' }) }, optionB: { text: 'Остаться.', execute: (state: GameState) => ({ newState: {}, log: '🚀 На земле.' }) } },
    { id: 'e80', name: '⭐ Звезда', description: 'Вы - звезда!', optionA: { text: 'Светить.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 30 }, motivation: clamp(state.motivation + 40, 0, 100) }, log: '⭐ Вы яркая звезда!' }) }, optionB: { text: 'Скромничать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '⭐ Недооцененный талант.' }) } },
    { id: 'e81', name: '🎁 Подарок судьбы', description: 'Судьба дарует подарок.', optionA: { text: 'Взять.', execute: (state: GameState) => ({ newState: { money: state.money + 2000, motivation: clamp(state.motivation + 50, 0, 100) }, log: '🎁 +$2000! Судьба щедра!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 5, 0, 100) }, log: '🎁 Принцип.' }) } },
    { id: 'e82', name: '🔥 Огонь', description: 'Огонь вдохновения!', optionA: { text: 'Гореть.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 50, 0, 100), charisma: { ...state.charisma, xp: state.charisma.xp + 20 } }, log: '🔥 Вы горите энергией!' }) }, optionB: { text: 'Охладиться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '🔥 Апатия.' }) } },
    { id: 'e83', name: '💎 Сокровище', description: 'Найдено сокровище!', optionA: { text: 'Присвоить.', execute: (state: GameState) => ({ newState: { money: state.money + 5000 }, log: '💎 +$5000! Сокровище найдено!' }) }, optionB: { text: 'Вернуть владельцу.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 30, 0, 100) }, log: '💎 Честность награждается.' }) } },
    { id: 'e84', name: '🌍 Мир', description: 'Мир полон возможностей.', optionA: { text: 'Исследовать.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 20, 0, 100), motivation: clamp(state.motivation + 30, 0, 100) }, log: '🌍 Новые горизонты!' }) }, optionB: { text: 'Остаться.', execute: (state: GameState) => ({ newState: {}, log: '🌍 Привычное место.' }) } },
    { id: 'e85', name: '👑 Корона', description: 'Вы король/королева!', optionA: { text: 'Принять.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 40 }, motivation: clamp(state.motivation + 50, 0, 100) }, log: '👑 Вы - правитель!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '👑 Не достоин.' }) } },
    { id: 'e86', name: '⚡ Молния', description: 'Молния вдохновения!', optionA: { text: 'Действовать.', execute: (state: GameState) => ({ newState: { money: state.money + 1000, intelligence: { ...state.intelligence, xp: state.intelligence.xp + 25 } }, log: '⚡ +$1000 + 25 интеллект!' }) }, optionB: { text: 'Ждать.', execute: (state: GameState) => ({ newState: {}, log: '⚡ Момент упущен.' }) } },
    { id: 'e87', name: '🎨 Творчество', description: 'Ваше творчество!', optionA: { text: 'Создавать.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 20 }, motivation: clamp(state.motivation + 30, 0, 100), money: state.money + 300 }, log: '🎨 +$300! Творчество окупается!' }) }, optionB: { text: 'Отдыхать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎨 Отдых нужен.' }) } },
    { id: 'e88', name: '🏅 Медаль', description: 'Вам вручают медаль!', optionA: { text: 'Получить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 40, 0, 100) }, log: '🏅 Честь вам!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '🏅 Гордость.' }) } },
    { id: 'e89', name: '🌺 Цветок', description: 'Цветок жизни распускается!', optionA: { text: 'Процветать.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 30, 0, 100), motivation: clamp(state.motivation + 35, 0, 100) }, log: '🌺 Жизнь расцветает!' }) }, optionB: { text: 'Увядать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 30, 0, 100) }, log: '🌺 Депрессия.' }) } },
    { id: 'e90', name: '🎵 Музыка', description: 'Музыка жизни!', optionA: { text: 'Танцевать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 40, 0, 100), health: clamp(state.health + 15, 0, 100) }, log: '🎵 Танец жизни!' }) }, optionB: { text: 'Слушать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 20, 0, 100) }, log: '🎵 Гармония.' }) } },
    { id: 'e91', name: '🚂 Поезд', description: 'Поезд успеха!', optionA: { text: 'Сесть.', execute: (state: GameState) => ({ newState: { money: state.money + 1500, hasJob: Math.random() < 0.4 }, log: '🚂 +$1500! В путь к успеху!' }) }, optionB: { text: 'Остаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 25, 0, 100) }, log: '🚂 Упущенный шанс.' }) } },
    { id: 'e92', name: '🎭 Театр', description: 'Жизнь - театр!', optionA: { text: 'Играть.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 25 }, money: state.money + 500 }, log: '🎭 +$500! Артист успешен!' }) }, optionB: { text: 'Быть зрителем.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎭 Наблюдение.' }) } },
    { id: 'e93', name: '⛰️ Гора', description: 'Вы покорили гору!', optionA: { text: 'Взойти выше.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 25, 0, 100), motivation: clamp(state.motivation + 50, 0, 100) }, log: '⛰️ Вершина успеха!' }) }, optionB: { text: 'Спуститься.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 25, 0, 100) }, log: '⛰️ Поражение.' }) } },
    { id: 'e94', name: '🌊 Волна', description: 'Волна везения!', optionA: { text: 'Поймать.', execute: (state: GameState) => ({ newState: { money: state.money + 2000, motivation: clamp(state.motivation + 40, 0, 100) }, log: '🌊 +$2000! Волна везения!' }) }, optionB: { text: 'Пусть прибыль.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '🌊 Упущено.' }) } },
    { id: 'e95', name: '🎪 Цирк жизни', description: 'Цирк жизни продолжается!', optionA: { text: 'Выступать.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 20 }, motivation: clamp(state.motivation + 35, 0, 100), money: state.money + 400 }, log: '🎪 +$400! Вы звезда цирка!' }) }, optionB: { text: 'Отдыхать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 15, 0, 100) }, log: '🎪 Отдых.' }) } },
    { id: 'e96', name: '🔮 Судьба', description: 'Судьба улыбается вам!', optionA: { text: 'Верить.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 50, 0, 100), money: state.money + 800 }, log: '🔮 +$800! Судьба благословляет!' }) }, optionB: { text: 'Сомневаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '🔮 Сомнения.' }) } },
    { id: 'e97', name: '💫 Звезда', description: 'Вы - упавшая звезда!', optionA: { text: 'Взлететь.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 35 }, motivation: clamp(state.motivation + 50, 0, 100) }, log: '💫 +35 харизма! Звезда вновь горит!' }) }, optionB: { text: 'Остаться.', execute: (state: GameState) => ({ newState: {}, log: '💫 Земля.' }) } },
    { id: 'e98', name: '🏆 Триумф', description: 'Триумф вашей жизни!', optionA: { text: 'Торжествовать.', execute: (state: GameState) => ({ newState: { money: state.money + 3000, motivation: clamp(state.motivation + 60, 0, 100), hasApartment: true, hasJob: true }, log: '🏆 +$3000! Триумф! Новая жизнь!' }) }, optionB: { text: 'Скромничать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 10, 0, 100) }, log: '🏆 Скромность.' }) } },
    { id: 'e99', name: '🌟 Свет', description: 'Свет в темноте!', optionA: { text: 'Следовать.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 25, 0, 100), motivation: clamp(state.motivation + 40, 0, 100) }, log: '🌟 Свет ведет!' }) }, optionB: { text: 'Остаться в тьме.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 30, 0, 100) }, log: '🌟 Мрак.' }) } },
    { id: 'e100', name: '👑 Королевство', description: 'Вы получаете королевство!', optionA: { text: 'Править.', execute: (state: GameState) => ({ newState: { money: state.money + 5000, charisma: { ...state.charisma, xp: state.charisma.xp + 50 }, hasApartment: true, hasJob: true }, log: '👑 +$5000! Вы король! Королевство ваше!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 50, 0, 100) }, log: '👑 Упущенная корона.' }) } },
    { id: 'e101', name: '🎯 Финал', description: 'Финал начинается!', optionA: { text: 'Финальный рывок.', execute: (state: GameState) => ({ newState: { money: state.money + 1000, motivation: clamp(state.motivation + 50, 0, 100) }, log: '🎯 +$1000! Финал победы!' }) }, optionB: { text: 'Конец.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 50, 0, 100) }, log: '🎯 Поражение.' }) } },
    { id: 'e102', name: '💎 Бриллиант', description: 'Вы - бриллиант!', optionA: { text: 'Сверкать.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 40 }, motivation: clamp(state.motivation + 50, 0, 100), money: state.money + 2000 }, log: '💎 +$2000 + 40 харизма! Вы бриллиант!' }) }, optionB: { text: 'Скрываться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 30, 0, 100) }, log: '💎 Талант скрыт.' }) } },
    { id: 'e103', name: '🚀 Полет в звезды', description: 'Полет к звездам начинается!', optionA: { text: 'Лететь.', execute: (state: GameState) => ({ newState: { health: clamp(state.health + 30, 0, 100), motivation: clamp(state.motivation + 60, 0, 100), money: state.money + 2500, hasJob: true }, log: '🚀 +$2500! Летим к звездам! Новая работа!' }) }, optionB: { text: 'Остаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 40, 0, 100) }, log: '🚀 Земля держит вас.' }) } },
    { id: 'e104', name: '🎊 Праздник жизни', description: 'Праздник жизни!', optionA: { text: 'Праздновать.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 60, 0, 100), hunger: 100, health: clamp(state.health + 20, 0, 100) }, log: '🎊 Жизнь - праздник!' }) }, optionB: { text: 'Работать.', execute: (state: GameState) => ({ newState: { money: state.money + 300 }, log: '💼 Работа.' }) } },
    { id: 'e105', name: '🌈 Радуга жизни', description: 'Радуга жизни!', optionA: { text: 'Следовать радуге.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 50, 0, 100), money: state.money + 2000 }, log: '🌈 +$2000! Радуга - счастье!' }) }, optionB: { text: 'Идти прямо.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 20, 0, 100) }, log: '🌈 Скучный путь.' }) } },
    { id: 'e106', name: '⭐ Вершина успеха', description: 'Вершина успеха достигнута!', optionA: { text: 'Насладиться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 70, 0, 100) }, log: '⭐ Вершина! Вы сделали это!' }) }, optionB: { text: 'Спуститься.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 50, 0, 100) }, log: '⭐ Падение.' }) } },
    { id: 'e107', name: '🎁 Судьба дарует', description: 'Судьба дарует вам финальный подарок!', optionA: { text: 'Принять.', execute: (state: GameState) => ({ newState: { money: state.money + 10000, hasApartment: true, hasJob: true, motivation: clamp(state.motivation + 70, 0, 100) }, log: '🎁 +$10000! ДОМ! РАБОТА! ЖИЗНЬ ИЗМЕНИЛАСЬ!' }) }, optionB: { text: 'Отказаться.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 70, 0, 100) }, log: '🎁 Величайшая ошибка жизни.' }) } },
    { id: 'e108', name: '🏅 Победа над судьбой', description: 'Вы победили судьбу!', optionA: { text: 'Торжествовать.', execute: (state: GameState) => ({ newState: { charisma: { ...state.charisma, xp: state.charisma.xp + 50 }, motivation: clamp(state.motivation + 80, 0, 100), money: state.money + 5000 }, log: '🏅 +$5000 + 50 харизма! Вы победили судьбу!' }) }, optionB: { text: 'Смириться.', execute: (state: GameState) => ({ newState: {}, log: '🏅 Капитуляция.' }) } },
    { id: 'e109', name: '🌟 Бесконечная звезда', description: 'Вы - бесконечная звезда!', optionA: { text: 'Светить вечно.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation + 100, 0, 100) }, log: '🌟 Вы светите вечно! Победа полная!' }) }, optionB: { text: 'Закат.', execute: (state: GameState) => ({ newState: { motivation: clamp(state.motivation - 100, 0, 100) }, log: '🌟 Конец.' }) } },
    { id: 'e110', name: '👑 КОРОНАЦИЯ', description: 'ФИНАЛЬНАЯ КОРОНАЦИЯ!', optionA: { text: 'БЫТЬ КОРОЛЁМ!', execute: (state: GameState) => ({ newState: { money: state.money + 50000, charisma: { ...state.charisma, xp: state.charisma.xp + 999 }, motivation: 100, hasApartment: true, hasJob: true, health: 100 }, log: '👑 КОРОЛЬ! ЖИЗНЬ - ПОБЕДА! ГОД+ ПРОЙДЕН! ФИНАЛ! КОНЕЦ!' }) }, optionB: { text: 'Нет.', execute: (state: GameState) => ({ newState: {}, log: '👑 Отказ от судьбы.' }) } }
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
    },
    {
        id: 'street_gambling',
        name: '🎲 Уличные азартные игры',
        description: 'Сыграть в кости или карты с местными. Высокий риск, высокая награда.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.money >= 10,
        execute: (state: GameState) => {
            const bet = Math.min(Math.floor(state.money * 0.1), 50);
            const win = Math.random() < 0.35;
            if (win) {
                const winnings = bet * (1 + Math.random() * 3);
                return { newState: { money: state.money + winnings, motivation: clamp(state.motivation + 5, 0, 100) }, log: `🎲 ВЫ ВЫИГРАЛИ! +$${winnings.toFixed(0)}!` };
            } else {
                return { newState: { money: state.money - bet, motivation: clamp(state.motivation - 10, 0, 100) }, log: `🎲 Вы проиграли -$${bet}. Азартные игры не приносят прибыль.` };
            }
        },
    },
    {
        id: 'teach_skills',
        name: '👨‍🏫 Обучать других навыкам',
        description: 'Помочь людям научиться чему-то, получить деньги или уважение.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.charisma.level >= 3,
        execute: (state: GameState) => {
            const earnings = 20 + state.charisma.level * 5;
            return { newState: { money: state.money + earnings, charisma: { ...state.charisma, xp: state.charisma.xp + 10 } }, log: `👨‍🏫 Вы научили кого-то навыку и заработали $${earnings}! +10 XP Харизма` };
        },
    },
    {
        id: 'meditation',
        name: '🧘 Медитация',
        description: 'Успокоить ум и восстановить мотивацию.',
        category: 'social',
        cost: 0,
        requirementsMet: () => true,
        execute: (state: GameState) => {
            return { newState: { motivation: clamp(state.motivation + 25, 0, 100) }, log: '🧘 Вы медитировали. Душа чувствует облегчение. +25 Мотивация' };
        },
    },
    {
        id: 'write_book',
        name: '📖 Написать историю о жизни',
        description: 'Поделиться своей историей в социальных сетях.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.intelligence.level >= 3,
        execute: (state: GameState) => {
            const likes = 100 + Math.floor(Math.random() * 500);
            const earnings = Math.floor(likes * 0.5);
            return { newState: { money: state.money + earnings }, log: `📖 Ваша история набрала ${likes} лайков! Вы заработали $${earnings}!` };
        },
    },
    {
        id: 'steal_item',
        name: '🔓 Попытка кражи',
        description: 'Украсть что-то из магазина. Высокий риск.',
        category: 'social',
        cost: 0,
        requirementsMet: (state) => state.dexterity.level >= 4,
        execute: (state: GameState) => {
            const success = Math.random() < 0.3 + (state.dexterity.level * 0.05);
            if (success) {
                const loot = 50 + Math.random() * 150;
                return { newState: { money: state.money + loot, factionRelations: { ...state.factionRelations, police: Math.max(0, state.factionRelations.police - 5) } }, log: `🔓 Вы успешно украли $${loot.toFixed(0)}! Полиция внимательнее...` };
            } else {
                return { newState: { policeAttention: Math.min(10, state.policeAttention + 2) }, log: '🚓 Охранник заметил вас! Едва удалось убежать.' };
            }
        },
    },
    {
        id: 'help_elderly',
        name: '🤲 Помочь пожилому человеку',
        description: 'Помочь старушке с покупками или по дому.',
        category: 'social',
        cost: 0,
        requirementsMet: () => true,
        execute: (state: GameState) => {
            const reward = Math.random() < 0.5 ? 15 : 40;
            return { newState: { money: state.money + reward, motivation: clamp(state.motivation + 15, 0, 100) }, log: `🤲 Старушка благодарна! Дала вам $${reward}. +15 Мотивация` };
        },
    },
    {
        id: 'organize_event',
        name: '🎉 Организовать вечеринку',
        description: 'Устроить маленький праздник, заработать на пожертвованиях.',
        category: 'social',
        cost: 50,
        requirementsMet: (state) => state.money >= 50 && state.charisma.level >= 2,
        execute: (state: GameState) => {
            const attendance = 5 + Math.floor(Math.random() * 20);
            const donations = attendance * (5 + state.charisma.level * 2);
            const profit = donations - 50;
            return { newState: { money: state.money + profit, motivation: clamp(state.motivation + 20, 0, 100) }, log: `🎉 Пришло ${attendance} человек! Вы заработали $${profit}!` };
        },
    },
    { id: 'busking', name: '🎸 Уличные выступления', description: 'Петь или играть музыку на улице.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (15 + Math.random() * 35), motivation: clamp(state.motivation + 10, 0, 100) }, log: '🎸 Люди благодарны! Деньги в кармане.' }) },
    { id: 'repair_stuff', name: '🔧 Чинить предметы', description: 'Чинить разломанные вещи для соседей.', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (30 + Math.random() * 40) }, log: '🔧 Чинили весь день. Заработали хорошо!' }) },
    { id: 'cook_food', name: '👨‍🍳 Готовить еду', description: 'Готовить еду и продавать соседям.', category: 'social', cost: 20, requirementsMet: (state) => state.money >= 20, execute: (state: GameState) => ({ newState: { money: state.money + (80 - 20 + Math.random() * 60) }, log: '👨‍🍳 Готовили деликатесы! +$60-80!' }) },
    { id: 'teach_english', name: '📚 Преподавать английский', description: 'Давать уроки английского соседям.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + 50, intelligence: { ...state.intelligence, xp: state.intelligence.xp + 15 } }, log: '📚 Урок прошел отлично! +$50 +15 XP' }) },
    { id: 'write_articles', name: '✍️ Писать статьи', description: 'Писать статьи в блог и зарабатывать на просмотрах.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => { const views = 500 + Math.random() * 3500; const earn = Math.floor(views / 5); return { newState: { money: state.money + earn }, log: `✍️ Статья получила ${Math.floor(views)} просмотров! +$${earn}` } } },
    { id: 'photo_session', name: '📷 Фотосессия', description: 'Фотографировать людей и продавать фото.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + (25 + Math.random() * 75) }, log: '📷 Отличные кадры! Люди платят хорошо!' }) },
    { id: 'translate_docs', name: '🌐 Переводить документы', description: 'Переводить документы для иностранцев.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 100 }, log: '🌐 Сложный перевод! +$100!' }) },
    { id: 'clean_windows', name: '🪟 Мыть окна', description: 'Мыть окна в многоэтажках.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 60, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 5, 0, 100), money: state.money + 60 }, log: '🪟 Покрутились на верёвке. +$60, -5 здоровья' }) },
    { id: 'car_wash', name: '🚗 Мывка автомобилей', description: 'Мыть машины на парковке.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + (20 + Math.random() * 40), hygiene: clamp(state.hygiene - 5, 0, 100) }, log: '🚗 Пару машин помыли. +$30-50!' }) },
    { id: 'dog_walking', name: '🐕 Выгуливать собак', description: 'Выгуливать собак для занятых людей.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + 25, motivation: clamp(state.motivation + 15, 0, 100) }, log: '🐕 Собаки счастливы, деньги в кармане. +$25!' }) },
    { id: 'resell_items', name: '💼 Перепродавать вещи', description: 'Покупать дешевые вещи и продавать дороже.', category: 'social', cost: 0, requirementsMet: (state) => state.money >= 50, execute: (state: GameState) => { const invested = Math.min(100, state.money * 0.5); const profit = invested + (Math.random() * invested * 0.8); return { newState: { money: state.money - invested + profit }, log: `💼 Удачная сделка! Прибыль $${Math.floor(profit * 0.3)}!` } } },
    { id: 'tutoring', name: '🎓 Репетиторство', description: 'Давать уроки по матиматике и русскому.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 75, intelligence: { ...state.intelligence, xp: state.intelligence.xp + 20 } }, log: '🎓 Репетитор отлично заработал! +$75 +20 XP' }) },
    { id: 'street_food', name: '🌭 Продавать еду на улице', description: 'Жарить сосиски и булки на углу.', category: 'social', cost: 30, requirementsMet: (state) => state.money >= 30, execute: (state: GameState) => ({ newState: { money: state.money + (120 - 30 + Math.random() * 80) }, log: '🌭 Бизнес выстрелил! +$100-150!' }) },
    { id: 'donate_plasma', name: '🩸 Донировать плазму', description: 'Сдать плазму в медицинском центре.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 70, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 10, 0, 100), money: state.money + 200 }, log: '🩸 Плазма - ценный товар! +$200, -10 здоровья' }) },
    { id: 'yard_work', name: '🛠️ Работы по дому', description: 'Делать ремонты и уборку в домах.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 50, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 8, 0, 100), money: state.money + 90 }, log: '🛠️ Хороший день на работе! +$90!' }) },
    { id: 'fortune_telling', name: '🔮 Гадание', description: 'Гадать для поверивших в судьбу.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (40 + Math.random() * 60), charisma: { ...state.charisma, xp: state.charisma.xp + 10 } }, log: '🔮 Люди верят в гадание! +$50-80!' }) },
    { id: 'panhandle_aggressive', name: '🎤 Агрессивное попрошайничество', description: 'Громко просить деньги на улице.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + (8 + Math.random() * 20), motivation: clamp(state.motivation - 5, 0, 100) }, log: '🎤 Люди в спешке дают деньги!' }) },
    { id: 'sing_for_money', name: '🎤 Петь в метро', description: 'Петь песни пассажирам метро.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (20 + Math.random() * 40) }, log: '🎤 Твои песни трогали сердца!' }) },
    { id: 'sell_flowers', name: '🌹 Продавать цветы', description: 'Продавать цветы на улице или у метро.', category: 'social', cost: 10, requirementsMet: (state) => state.money >= 10, execute: (state: GameState) => ({ newState: { money: state.money + (50 - 10 + Math.random() * 40) }, log: '🌹 Цветы быстро разошлись!' }) },
    { id: 'sell_newspapers', name: '📰 Продавать газеты', description: 'Продавать старые газеты и журналы.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + (5 + Math.random() * 15) }, log: '📰 Несколько экземпляров продано!' }) },
    { id: 'recycle_cans', name: '♻️ Собирать и продавать тару', description: 'Собирать банки и бутылки для переработки.', category: 'resource', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + (10 + Math.random() * 25), hygiene: clamp(state.hygiene - 10, 0, 100) }, log: '♻️ Тара дорого ценится!' }) },
    { id: 'find_treasures', name: '🔍 Искать сокровища на свалке', description: 'Копаться на свалке в поисках ценного.', category: 'resource', cost: 0, requirementsMet: () => true, execute: (state: GameState) => { const found = Math.random() < 0.3; return { newState: { money: state.money + (found ? 200 : 10), hygiene: clamp(state.hygiene - 20, 0, 100) }, log: found ? '💎 НАЙДЕН КЛАД!!!' : '🔍 Только мусор...' } } },
    { id: 'wash_clothes', name: '👕 Стирать чужую одежду', description: 'Зарабатывать на стирке одежды для соседей.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + 30, hygiene: clamp(state.hygiene - 5, 0, 100) }, log: '👕 Хорошо постирали!' }) },
    { id: 'guard_parking', name: '🚗 Охранять припаркованные машины', description: 'Сидеть около машин и охранять их.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 40, execute: (state: GameState) => ({ newState: { money: state.money + 40 }, log: '🚗 Машины в сохранности, деньги получены!' }) },
    { id: 'sell_plasma_weekly', name: '🩸 Еженедельная сдача плазмы', description: 'Регулярно сдавать плазму.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 60, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 15, 0, 100), money: state.money + 250 }, log: '🩸 Регулярный заработок!' }) },
    { id: 'teach_sports', name: '⚽ Преподавать спорт', description: 'Учить детей играть в футбол или другие игры.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 70, execute: (state: GameState) => ({ newState: { money: state.money + 60, health: clamp(state.health - 5, 0, 100) }, log: '⚽ Дети рады, деньги заработаны!' }) },
    { id: 'story_writing', name: '📚 Писать рассказы', description: 'Писать короткие рассказы и публиковать в интернете.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + 80 }, log: '📚 Твой рассказ получил лайки!' }) },
    { id: 'poetry_slam', name: '✒️ Стихи на улице', description: 'Читать стихи и продавать брошюры.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 35, motivation: clamp(state.motivation + 10, 0, 100) }, log: '✒️ Люди прониклись твоим творчеством!' }) },
    { id: 'dance_for_money', name: '💃 Танцевать на улице', description: 'Танцевать и зарабатывать на пожертвованиях.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (25 + Math.random() * 50), health: clamp(state.health - 5, 0, 100) }, log: '💃 Люди в восторге! Танцевал весь день!' }) },
    { id: 'acrobatics', name: '🤸 Акробатика на улице', description: 'Делать трюки для толпы.', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + (50 + Math.random() * 80), health: clamp(state.health - 15, 0, 100) }, log: '🤸 ПОТРЯСАЮЩИЕ ТРЮКИ! Все восхищены!' }) },
    { id: 'sell_cigarettes', name: '🚬 Продавать сигареты', description: 'Покупать сигареты и перепродавать по завышенной цене.', category: 'social', cost: 0, requirementsMet: (state) => state.money >= 30, execute: (state: GameState) => ({ newState: { money: state.money + (30 + Math.random() * 40) }, log: '🚬 Табак хорошо продаётся!' }) },
    { id: 'illegal_betting', name: '🎰 Подпольные ставки', description: 'Участвовать в нелегальных азартных играх.', category: 'social', cost: 50, requirementsMet: (state) => state.money >= 50 && state.dexterity.level >= 3, execute: (state: GameState) => { const win = Math.random() < 0.25; return { newState: { money: state.money + (win ? 300 : -50) }, log: win ? '🎰 ОГРОМНЫЙ ВЫИГРЫШ!' : '🎰 Проиграли...' } } },
    { id: 'drug_dealing_small', name: '💊 Мелкая торговля', description: 'Продавать маленькие порции (высокий риск).', category: 'social', cost: 0, requirementsMet: (state) => state.policeAttention < 5, execute: (state: GameState) => ({ newState: { money: state.money + (100 + Math.random() * 200), policeAttention: Math.min(10, state.policeAttention + 1) }, log: '💊 Прибыль отличная, но полиция чует...' }) },
    { id: 'propaganda_work', name: '📢 Раздавать листовки', description: 'Раздавать рекламные листовки.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + 25 }, log: '📢 Мусор, но деньги!' }) },
    { id: 'move_boxes', name: '📦 Грузчик', description: 'Помогать переносить тяжёлые вещи.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 60, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 10, 0, 100), money: state.money + 70 }, log: '📦 Мышцы болят, но деньги есть!' }) },
    { id: 'tutor_rich', name: '👨‍🎓 Репетиторство для богатых', description: 'Давать дорогие уроки состоятельным.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + 150 }, log: '👨‍🎓 Богатые люди платят хорошо!' }) },
    { id: 'street_magic', name: '🎩 Уличная магия', description: 'Делать фокусы для толпы.', category: 'social', cost: 20, requirementsMet: (state) => state.money >= 20 && state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (100 - 20 + Math.random() * 80) }, log: '🎩 Люди восхищены твоей магией!' }) },
    { id: 'caricature_draw', name: '🎨 Рисовать карикатуры', description: 'Рисовать карикатуры для туристов.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (30 + Math.random() * 50) }, log: '🎨 Люди любят смешные рисунки!' }) },
    { id: 'tarot_scam', name: '🔮 Гадание-афёра', description: 'Обманывать людей неправдивым гаданием.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 4, execute: (state: GameState) => { const caught = Math.random() < 0.1; return { newState: { money: state.money + (caught ? 0 : 200), motivation: clamp(state.motivation + (caught ? -30 : 0), 0, 100) }, log: caught ? '⚠️ ВАС ПОЙМАЛИ!' : '🔮 Лохи поверили!' } } },
    { id: 'teach_kids', name: '👶 Присматривать за детьми', description: 'Сидеть с чужими детьми.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + 45 }, log: '👶 Дети были послушны!' }) },
    { id: 'garden_work', name: '🌱 Работать в саду/огороде', description: 'Копать, сажать, ухаживать за растениями.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 50, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 8, 0, 100), money: state.money + 55 }, log: '🌱 Огород принёс прибыль!' }) },
    { id: 'deliver_pizza', name: '🍕 Доставка пиццы', description: 'Доставлять пиццу на велосипеде.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 60, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 5, 0, 100), money: state.money + 85 }, log: '🍕 Пицца доставлена!' }) },
    { id: 'babysit', name: '👧 Няня', description: 'Быть няней для детей.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 70 }, log: '👧 Дети заснули, деньги получены!' }) },
    { id: 'cleaning_service', name: '🧹 Служба уборки', description: 'Генеральная уборка квартир.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 50, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 10, 0, 100), money: state.money + 120 }, log: '🧹 Квартиры идеальны!' }) },
    { id: 'sell_art', name: '🎨 Продавать картины', description: 'Рисовать и продавать картины.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (60 + Math.random() * 100) }, log: '🎨 Искусство продано!' }) },
    { id: 'porn_acting', name: '📹 Взрослый кинематограф', description: 'Сниматься в... весьма специфичных фильмах.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + 500, motivation: clamp(state.motivation - 40, 0, 100) }, log: '📹 Отличный заработок, но психика...' }) },
    { id: 'pickpocketing', name: '🎯 Карманничество', description: 'Красть кошельки из карманов (очень опасно!).', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 5, execute: (state: GameState) => { const success = Math.random() < 0.2; return { newState: { money: state.money + (success ? 300 : 0), policeAttention: state.policeAttention + (success ? 2 : 5) }, log: success ? '🎯 Деньги украдены!' : '🎯 ВАС ВИДЕЛИ! ПОЛИЦИЯ!' } } },
    { id: 'sell_information', name: '📱 Продавать информацию', description: 'Продавать секреты за деньги.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 200 }, log: '📱 Информация в цене!' }) },
    { id: 'paint_house', name: '🎨 Красить дома', description: 'Красить стены и заборы.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + 110 }, log: '🎨 Краска высохла, деньги в кармане!' }) },
    { id: 'sell_blood', name: '💉 Продавать кровь', description: 'Сдавать кровь в больницу.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 70, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 5, 0, 100), money: state.money + 150 }, log: '💉 Кровь ценна!' }) },
    { id: 'scam_tourist', name: '🌍 Обманывать туристов', description: 'Обманывать иностранцев при обмене денег.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 4, execute: (state: GameState) => { const caught = Math.random() < 0.15; return { newState: { money: state.money + (caught ? 0 : 400), policeAttention: state.policeAttention + (caught ? 3 : 0) }, log: caught ? '🚓 АРЕСТ!' : '🌍 Туристы обведены!' } } },
    { id: 'street_cleaning', name: '🧹 Уборка улиц', description: 'Работать дворником на улице.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + 50 }, log: '🧹 Улицы чисты!' }) },
    { id: 'help_police', name: '🚓 Помочь полиции', description: 'Помочь полиции поймать преступника.', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 500, factionRelations: { ...state.factionRelations, police: Math.min(100, state.factionRelations.police + 30) } }, log: '🚓 Награда от полиции!' }) },
    { id: 'sell_fake_docs', name: '📋 Продавать поддельные документы', description: 'Продавать поддельные паспорта/лицензии.', category: 'social', cost: 100, requirementsMet: (state) => state.money >= 100 && state.intelligence.level >= 4, execute: (state: GameState) => { const busted = Math.random() < 0.2; return { newState: { money: state.money + (busted ? -100 : 800), policeAttention: state.policeAttention + (busted ? 5 : 1) }, log: busted ? '❌ ФСБ перехватили!' : '📋 Документы проданы!' } } },
    { id: 'online_dating_scam', name: '💘 Романтическая афёра', description: 'Обманывать людей в любовных целях.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + (300 + Math.random() * 400), motivation: clamp(state.motivation - 20, 0, 100) }, log: '💘 Афёра выполнена, но совесть болит...' }) },
    { id: 'work_at_club', name: '🍹 Работать в клубе', description: 'Работать официантом или barista в клубе.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 2 && state.hygiene > 70, execute: (state: GameState) => ({ newState: { money: state.money + 95 }, log: '🍹 Хороший день в клубе!' }) },
    { id: 'mime_performance', name: '🎭 Мим на улице', description: 'Показывать мимическое искусство для туристов.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (40 + Math.random() * 60) }, log: '🎭 Туристы восхищены!' }) },
    { id: 'coin_tricks', name: '🪙 Фокусы с монетами', description: 'Делать фокусы с монетами и заработать на пожертвованиях.', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (25 + Math.random() * 50) }, log: '🪙 Люди видели волшебство!' }) },
    { id: 'busking_complex', name: '🎺 Сложные музыкальные номера', description: 'Играть на музыкальных инструментах на улице.', category: 'social', cost: 30, requirementsMet: (state) => state.money >= 30 && state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (150 - 30 + Math.random() * 100) }, log: '🎺 Величайший концерт на улице!' }) },
    { id: 'sell_bootleg', name: '🎬 Продавать пиратские видео', description: 'Продавать пиратские фильмы и сериалы.', category: 'social', cost: 20, requirementsMet: (state) => state.money >= 20, execute: (state: GameState) => { const busted = Math.random() < 0.1; return { newState: { money: state.money + (busted ? -20 : 100) }, log: busted ? '⚖️ Полиция конфисковала!' : '🎬 Контрафакт продан!' } } },
    { id: 'scavenge_metal', name: '🔩 Собирать металлолом', description: 'Собирать и продавать железо и другие металлы.', category: 'resource', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + (15 + Math.random() * 40), hygiene: clamp(state.hygiene - 15, 0, 100) }, log: '🔩 Металлолом хорошо ценится!' }) },
    { id: 'construction_work', name: '🏗️ Строительные работы', description: 'Помогать на строительных площадках.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 70, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 12, 0, 100), money: state.money + 140 }, log: '🏗️ День на стройке!' }) },
    { id: 'sell_recipes', name: '👨‍🍳 Продавать рецепты', description: 'Собирать и продавать рецепты известных блюд.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + 50 }, log: '👨‍🍳 Повара интересуются!' }) },
    { id: 'sell_jokes', name: '😂 Рассказывать шутки за деньги', description: 'Развлекать людей шутками на улице.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (20 + Math.random() * 40) }, log: '😂 Люди смеялись!' }) },
    { id: 'hair_cutting', name: '✂️ Стричь волосы', description: 'Стричь волосы на улице.', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 75 }, log: '✂️ Новая причёска!' }) },
    { id: 'shoe_shining', name: '👞 Чистить обувь', description: 'Чистить и блеснить обувь богатым людям.', category: 'social', cost: 0, requirementsMet: () => true, execute: (state: GameState) => ({ newState: { money: state.money + 20 }, log: '👞 Туфли блестят!' }) },
    { id: 'deliver_packages', name: '📦 Доставлять посылки', description: 'Курьерская служба для отправки посылок.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 50, execute: (state: GameState) => ({ newState: { health: clamp(state.health - 5, 0, 100), money: state.money + 65 }, log: '📦 Все посылки доставлены!' }) },
    { id: 'language_tutoring', name: '🗣️ Преподавать языки', description: 'Учить иностранные языки на улице/онлайн.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + 120 }, log: '🗣️ Ученики довольны!' }) },
    { id: 'sell_music', name: '🎵 Продавать музыку', description: 'Продавать свои песни/битаты онлайн.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (60 + Math.random() * 100) }, log: '🎵 Музыка продана!' }) },
    { id: 'teach_dance', name: '💃 Преподавать танцы', description: 'Давать уроки танцев.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3 && state.health > 60, execute: (state: GameState) => ({ newState: { money: state.money + 85, health: clamp(state.health - 5, 0, 100) }, log: '💃 Танцоры учатся!' }) },
    { id: 'photography', name: '📸 Профессиональная фотография', description: 'Фотографировать на мероприятиях.', category: 'social', cost: 50, requirementsMet: (state) => state.money >= 50 && state.intelligence.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (200 - 50 + Math.random() * 150) }, log: '📸 Фото отличные!' }) },
    { id: 'security_consulting', name: '🔐 Консультировать по безопасности', description: 'Давать советы по защите от преступников.', category: 'social', cost: 0, requirementsMet: (state) => state.dexterity.level >= 4, execute: (state: GameState) => ({ newState: { money: state.money + 110 }, log: '🔐 Люди чувствуют себя безопаснее!' }) },
    { id: 'sell_art_online', name: '🎨 Продавать арт онлайн', description: 'Рисовать и продавать картины в интернете.', category: 'social', cost: 0, requirementsMet: (state) => state.intelligence.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + (80 + Math.random() * 120) }, log: '🎨 Художник заработал!' }) },
    { id: 'coaching', name: '🏆 Тренировать спортсменов', description: 'Быть тренером/коучем.', category: 'social', cost: 0, requirementsMet: (state) => state.health > 70 && state.dexterity.level >= 3, execute: (state: GameState) => ({ newState: { money: state.money + 130 }, log: '🏆 Чемпионы готовы!' }) },
    { id: 'sell_crafts', name: '🧵 Продавать ручной работы', description: 'Делать и продавать изделия ручной работы.', category: 'social', cost: 10, requirementsMet: (state) => state.money >= 10 && state.intelligence.level >= 2, execute: (state: GameState) => ({ newState: { money: state.money + (80 - 10 + Math.random() * 60) }, log: '🧵 Рукоделие продано!' }) },
    { id: 'youtube_content', name: '📺 Создавать YouTube контент', description: 'Снимать видео и зарабатывать на просмотрах.', category: 'social', cost: 0, requirementsMet: (state) => state.charisma.level >= 3, execute: (state: GameState) => { const views = 1000 + Math.random() * 10000; return { newState: { money: state.money + Math.floor(views / 10) }, log: `📺 ${Math.floor(views)} просмотров! +$${Math.floor(views / 10)}` } } }
];

export const marketEvents: MarketEvent[] = [
    { text: "Рынок в панике! Все акции падают на 15-25%.", effect: -0.2, type: 'all' },
    { text: "Бычий рынок! Все акции растут на 10-20%.", effect: 0.15, type: 'all' },
    { text: "Прорыв в IT! Акции технологических компаний взлетели.", effect: 0.3, type: 'sector', sectorId: 'tech' },
    { text: "Скандал в ритейле. Акции розничных сетей обвалились.", effect: -0.25, type: 'sector', sectorId: 'retail' },
    { text: "Новый закон об энергетике. Акции энергетических компаний нестабильны.", effect: 0.1, type: 'sector', sectorId: 'energy' },
];

    
