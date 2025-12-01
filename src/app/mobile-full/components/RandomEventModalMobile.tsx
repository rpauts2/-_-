'use client';

import { RandomEvent } from '@/lib/types';
import { GameState } from '@/lib/types';
import React from 'react';

interface RandomEventModalMobileProps {
  event: RandomEvent | null;
  onChoiceA: () => void;
  onChoiceB: () => void;
}

export default function RandomEventModalMobile({ event, onChoiceA, onChoiceB }: RandomEventModalMobileProps) {
  if (!event) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gradient-to-b from-blue-900 to-purple-900 p-6 rounded-2xl max-w-md w-full border-3 border-blue-400 shadow-2xl">
        <div className="text-4xl mb-3 text-center">{event.name.split(' ')[0]}</div>
        <h2 className="text-2xl font-black text-white mb-3 text-center">{event.name}</h2>
        <p className="text-sm text-blue-100 mb-6 text-center">{event.description}</p>
        
        <div className="space-y-2">
          <button
            onClick={onChoiceA}
            className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-lg transition shadow-md transform hover:scale-105"
          >
            ✅ {event.optionA.text}
          </button>
          <button
            onClick={onChoiceB}
            className="w-full px-4 py-3 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-bold rounded-lg transition shadow-md transform hover:scale-105"
          >
            ⚠️ {event.optionB.text}
          </button>
        </div>
      </div>
    </div>
  );
}
