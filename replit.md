# 🎮 Бомж Симулятор - Мобильная версия (PWA)

## Overview
"Бомж Симулятор" is a mobile-first Progressive Web Application (PWA) game designed to provide a rich, interactive simulation experience. The game challenges players to navigate the life of a homeless person, making choices that influence their survival, well-being, and eventual fate. It features a comprehensive storyline with multiple acts and endings, dynamic gameplay mechanics, and a visually engaging user interface. The project aims to deliver a fully functional, cross-platform game with deep narrative and strategic elements.

## User Preferences
- I prefer simple language.
- I want iterative development.
- Ask before making major changes.
- I prefer detailed explanations.
- Do not make changes to folder `Z`.
- Do not make changes to file `Y`.

## System Architecture
The game is built as a PWA, primarily targeting mobile platforms while also being accessible via web. The core architecture is based on React for the UI and Zustand for state management, ensuring a reactive and efficient user experience.

### UI/UX Decisions
- **Epic MainMenu**: Features animations, gradients, and characteristic cards.
- **Beautiful GameUI**: Includes a header with colored stats and improved buttons.
- **Polished StatsPanel**: Uses aesthetically pleasing cards for money and status display.
- **Enhanced Visual Effects**: Implements progress bars, hover effects, shadows, and scaling for an engaging look.
- **Animations**: Utilizes `bounce`, `pulse`, `scale`, and `transition` effects across various elements.
- **Color Schemes**: Employs beautiful and distinct color schemes for different information types.

### Technical Implementations
- **State Management**: Zustand store is used for persistent state management with automatic saving and integrated automation logic (e.g., daily events, act transitions).
- **Game Logic**: The `nextDay()` function encapsulates the complete daily cycle logic, including events, debts, profits, and rent.
- **Story System**: Features a 4-act structure with automatic transitions and 5 distinct endings based on player choices and relationships.
- **Relationship System**: Tracks player relationships with NPCs like Vasya and Colleagues (0-100 scale).
- **Combo System**: Rewards specific sequences of actions with bonuses (e.g., health, XP, profit).
- **Dynamic Prices**: Shop prices adjust based on player status (e.g., discounts for poor, surcharges for rich).
- **Path System**: Player choices determine a criminal or legal path, influencing available actions and endings.
- **Auto-save**: Game progress is automatically saved to `localStorage`.

### Feature Specifications
- **19 Fully Functional Tabs**: Including Story, Status, Actions, Work, Events, Skills, Inventory, Shop, Business, Market, Debt, Real Estate, Conflicts, Schemes, Companions, Goals, Map, Log, and Enemies.
- **Extensive Game Data**: Over 100 actions, 30+ random events, 20 conflict events, 3 schemes, 11 achievements, 8 locations, 3 skills, 5 business sectors, and 4 enemy types.
- **Automated Systems**: Daily random events, market events, debt calculations, profit generation, and rent deductions are automatically processed.

### System Design Choices
- **Modularity**: The UI is composed of numerous panels (`StoryPanel`, `StatsPanel`, etc.) each handling specific game functionalities.
- **Data-Driven**: Game content is extensively managed via `game-data.ts`, a comprehensive data file of over 1600 lines, ensuring easy content updates and scalability.
- **PWA Capabilities**: Designed for cross-platform compatibility (Android, iOS, Web) with auto-saving and offline access.

### Folder Structure
```
/src/app/mobile-full/
├── page.tsx                    # Entry point
├── store.ts                    # Zustand store + automation + act systems
├── components/
│   ├── MainMenu.tsx           # Main menu
│   ├── GameUI.tsx             # Game UI (19 tabs)
│   └── panels/                # Individual panel components
│       ├── StoryPanel.tsx
│       ├── StatsPanel.tsx
│       └── ... (other panels)
/src/lib/
├── game-data.ts                # All game data (1600+ lines, 100% integrated)
├── types.ts                    # TypeScript types
└── contexts/GameContext.tsx    # Web version specific context (if applicable)
```

## External Dependencies
- **Zustand**: State management library.
- **LocalStorage**: For auto-saving game state.
- **TypeScript**: For type safety and improved code quality.