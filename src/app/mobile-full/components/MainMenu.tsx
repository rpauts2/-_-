'use client';

export default function MainMenu({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
      <div className="text-center max-w-sm">
        <h1 className="text-5xl font-bold mb-2">🏚️</h1>
        <h2 className="text-3xl font-bold mb-4">Бомж Симулятор</h2>
        <p className="text-xl text-gray-300 mb-8">От нищеты к успеху</p>
        
        <div className="bg-white/10 backdrop-blur p-6 rounded-lg mb-8 border border-white/20">
          <p className="text-gray-200 leading-relaxed mb-4">
            Симуляция выживания, где ты начинаешь с нуля на улице и развиваешься в успешного бизнесмена.
          </p>
          <div className="space-y-2 text-sm text-gray-300">
            <p>💪 Развивай навыки: Ловкость, Харизма, Интеллект</p>
            <p>💼 Выбирай работу и начни свой бизнес</p>
            <p>🎯 Достигай целей и становись богатым</p>
            <p>⚡ Опасный путь: преступные схемы и аферы</p>
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold py-4 px-6 rounded-lg hover:from-blue-600 hover:to-blue-800 transition-all text-lg"
        >
          НАЧАТЬ ИГРУ
        </button>

        <p className="text-gray-500 text-xs mt-6">Автосохранение включено</p>
      </div>
    </div>
  );
}
