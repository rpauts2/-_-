'use client';

import { ConflictEvent, GameState } from '@/lib/types';
import React from 'react';

interface ConflictModalMobileProps {
  conflict: ConflictEvent | null;
  onChoice: (choiceId: string) => void;
  gameState: GameState;
}

export default function ConflictModalMobile({ conflict, onChoice, gameState }: ConflictModalMobileProps) {
  if (!conflict) return null;

  const getChoiceIcon = (id: string) => {
    switch(id) {
      case 'fight': return '⚔️';
      case 'run': return '🏃';
      case 'pay': return '💰';
      case 'talk': return '💬';
      case 'bluff': return '🎭';
      default: return '❓';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gradient-to-b from-red-900 to-orange-900 p-6 rounded-2xl max-w-md w-full border-3 border-red-500 shadow-2xl">
        <div className="text-5xl mb-3 text-center">⚔️</div>
        <h2 className="text-2xl font-black text-white mb-2 text-center animate-pulse">{conflict.name}</h2>
        <p className="text-sm text-red-100 mb-3 text-center">{conflict.description}</p>
        <p className="text-xs text-red-200 mb-4 text-center">Противников: {conflict.opponents.count}</p>
        
        <div className="grid grid-cols-2 gap-2">
          {conflict.choices.map((choice) => {
            const canChoose = choice.requirements(gameState);
            return (
              <button
                key={choice.id}
                onClick={() => onChoice(choice.id)}
                disabled={!canChoose}
                className={`px-3 py-2 rounded-lg font-bold text-xs transition ${
                  canChoose 
                    ? 'bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white shadow-md transform hover:scale-105' 
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                <div className="text-lg">{getChoiceIcon(choice.id)}</div>
                <div className="text-xs leading-tight">{choice.text}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
