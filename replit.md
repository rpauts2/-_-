# Бомж Симулятор - От нищеты к успеху

## Обзор
Текстовый симулятор выживания на улице. Игрок начинает как бомж с нуля и развивается к успешному предпринимателю. Включает:
- Сложную систему статов (здоровье, гигиена, психика, деньги)
- Множество действий и побочных квестов
- AI-интеграцию (Genkit) для генерации событий
- Firebase для сохранения прогресса

## Версии

### 1. Веб-версия (Next.js)
- **URL**: http://localhost:5000
- **Путь**: `/src/app/game/page.tsx`
- **Функции**: Полнофункциональная версия с графиками, административной панелью
- **Технология**: Next.js 15.3.3 + Tailwind CSS + Radix UI

### 2. Мобильная версия (PWA)
- **URL**: http://localhost:5000 (с manifest.json)
- **Установка на Android**: Меню браузера → "Установить приложение"
- **Преимущества**: Работает офлайн, полноэкранный режим как нативное приложение

### 3. Мобильная страница (оптимизированный UI)
- **URL**: http://localhost:5000/mobile
- **Путь**: `/src/app/mobile/page.tsx`
- **Преимущества**: Минималистичный интерфейс для телефонов, быстрая загрузка

## Структура проекта
```
/src
├── app/
│   ├── game/page.tsx       # Основная игра
│   ├── mobile/page.tsx     # Мобильный интерфейс
│   ├── layout.tsx          # PWA конфигурация
│   └── ...другие страницы
├── components/
│   ├── game/               # Компоненты игры
│   └── ui/                 # UI компоненты (Radix UI)
├── lib/
│   ├── game-data.ts        # Игровая логика (1600+ строк)
│   ├── types.ts            # TypeScript типы
│   └── utils.ts
├── ai/
│   ├── genkit.ts           # Genkit AI конфигурация
│   └── flows/              # AI flows для событий
└── contexts/
    └── GameContext.tsx     # Game state management

/public
├── manifest.json           # PWA манифест
├── sw.js                   # Service Worker
└── service-worker-register.js

next.config.ts             # Next.js конфигурация
package.json               # Зависимости
```

## Команды

### Разработка
```bash
npm run dev              # Запустить dev сервер (http://localhost:5000)
npm run build            # Build для production
npm run start            # Запустить production сервер
npm run genkit:watch    # Запустить Genkit AI dev сервер
```

### Проверка
```bash
npm run lint             # ESLint проверка
npm run typecheck        # TypeScript проверка типов
```

## Развертывание

### На Android (PWA)
1. Открыть http://localhost:5000 в Chrome/Firefox на телефоне
2. Нажать меню (три точки) → "Установить приложение"
3. Приложение появится на главном экране

### Как нативное приложение
- Использовать Capacitor или React Native для компиляции в APK
- PWA версия уже работает как квази-нативное приложение с offline поддержкой

## Технологии
- **Frontend**: Next.js, React, TypeScript, Tailwind CSS, Radix UI
- **State**: GameContext + Zustand (в мобильной версии)
- **UI Library**: Recharts, Embla Carousel
- **AI**: Genkit (Google AI), Cloudflare Workers
- **Backend**: Next.js API routes
- **Storage**: Firebase, LocalStorage (для PWA)
- **Forms**: React Hook Form + Zod validation

## Зависимости (ключевые)
- next 15.3.3
- react 18.3.1
- genkit 1.20.0
- firebase 11.9.1
- zod 3.24.2
- tailwindcss 3.4.1
- recharts 2.15.1

## Известные проблемы
- (Нет актуальных на данный момент)

## Дальнейшее развитие
- [ ] Полная React Native конвертация для полного нативного приложения
- [ ] Интеграция с Google Play Store
- [ ] Мультиплеер функционал
- [ ] Синхронизация между устройствами
- [ ] Пакетное сохранение в облако

## Последние изменения (27 ноября 2025)
- ✅ Создана PWA версия (manifest.json, service worker)
- ✅ Добавлена оптимизированная мобильная страница (/mobile)
- ✅ Настроена установка как приложение на Android
- ✅ Offline поддержка через service worker
