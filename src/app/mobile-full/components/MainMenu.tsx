'use client';
import { useState } from 'react';

export default function MainMenu({ onStart }: { onStart: () => void }) {
  const [isHovering, setIsHovering] = useState(false);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-purple-950 to-gray-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Анимированные огни в фоне */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-900/30 rounded-full mix-blend-screen filter blur-3xl animate-pulse" style={{animationDuration: '4s'}} />
        <div className="absolute -bottom-32 right-10 w-96 h-96 bg-blue-900/30 rounded-full mix-blend-screen filter blur-3xl animate-pulse" style={{animationDuration: '5s'}} />
      </div>

      <div className="relative z-10 text-center max-w-md">
        {/* Заголовок с анимацией */}
        <div className="mb-8 animate-bounce" style={{animationDuration: '2s'}}>
          <div className="text-8xl mb-4 inline-block transform hover:scale-110 transition-transform duration-300">🏚️</div>
        </div>
        
        <h1 className="text-6xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 animate-pulse" style={{animationDuration: '2s'}}>
          БОМЖ
        </h1>
        <h2 className="text-5xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
          СИМУЛЯТОР
        </h2>
        <p className="text-2xl text-gray-300 mb-8 font-bold">От нищеты к успеху 💰</p>
        
        {/* Характеристики с карточками */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <div className="bg-gradient-to-br from-red-900/50 to-orange-900/50 p-4 rounded-lg border border-red-700/50 backdrop-blur hover:from-red-800/50 hover:to-orange-800/50 transition-all transform hover:scale-105">
            <div className="text-3xl mb-1">💪</div>
            <div className="text-xs font-bold text-gray-200">3 Навыка</div>
          </div>
          <div className="bg-gradient-to-br from-green-900/50 to-teal-900/50 p-4 rounded-lg border border-green-700/50 backdrop-blur hover:from-green-800/50 hover:to-teal-800/50 transition-all transform hover:scale-105">
            <div className="text-3xl mb-1">💼</div>
            <div className="text-xs font-bold text-gray-200">3 Работы</div>
          </div>
          <div className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 p-4 rounded-lg border border-blue-700/50 backdrop-blur hover:from-blue-800/50 hover:to-cyan-800/50 transition-all transform hover:scale-105">
            <div className="text-3xl mb-1">🎲</div>
            <div className="text-xs font-bold text-gray-200">30+ События</div>
          </div>
          <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 p-4 rounded-lg border border-purple-700/50 backdrop-blur hover:from-purple-800/50 hover:to-pink-800/50 transition-all transform hover:scale-105">
            <div className="text-3xl mb-1">🏆</div>
            <div className="text-xs font-bold text-gray-200">5 Концовок</div>
          </div>
        </div>

        {/* Описание */}
        <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md p-6 rounded-xl mb-8 border border-white/20 shadow-xl">
          <p className="text-gray-100 leading-relaxed mb-4 text-sm font-semibold">
            🌍 Ты на улице. 🏚️ Твоя цель: выжить, подняться и выбрать свой путь.
          </p>
          <div className="space-y-2 text-xs text-gray-300">
            <p>✅ 18 вкладок с разным геймплеем</p>
            <p>✅ 100+ интерактивных действий</p>
            <p>✅ Система сюжета с 4 актами</p>
            <p>✅ Криминал, бизнес, работа, аферы</p>
          </div>
        </div>

        {/* Кнопка с эффектами */}
        <button
          onClick={() => {
            console.log('[MAINMENU] Кнопка нажата!');
            onStart();
          }}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className={`w-full relative group overflow-hidden font-black py-4 px-6 rounded-xl text-lg transition-all duration-300 transform ${
            isHovering ? 'scale-105 shadow-2xl' : 'shadow-lg'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 transition-all duration-300" />
          <div className={`absolute inset-0 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 opacity-0 transition-all duration-300 ${isHovering ? 'opacity-100' : ''}`} />
          <span className="relative text-white flex items-center justify-center gap-2">
            🎮 НАЧАТЬ ПРИКЛЮЧЕНИЕ! 🎮
          </span>
        </button>

        {/* Нижний текст */}
        <div className="mt-8 space-y-2">
          <p className="text-gray-400 text-xs">✨ Автосохранение включено | Веб + Мобиль</p>
          <p className="text-gray-500 text-xs font-light">Сложность: ЭКСТРЕМАЛЬНАЯ 💀</p>
        </div>
      </div>
    </div>
  );
}
