'use client';

import type { GameState } from '@/lib/types';
import { useGameStore } from '../../store';
import { useState, useMemo } from 'react';

interface Offer {
  id: string;
  icon: string;
  title: string;
  description: string;
  reward: number;
  requirements: string;
  risk: 'low' | 'medium' | 'high';
  action: () => void;
}

export default function OffersPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [accepted, setAccepted] = useState<string[]>([]);

  const offers: Offer[] = useMemo(() => [
    {
      id: 'job_offer',
      icon: '💼',
      title: 'Постоянная работа',
      description: 'Фирма ищет рабочего. $80/день',
      reward: 80,
      requirements: 'Здоровье > 50',
      risk: 'low',
      action: () => {
        if (state.health > 50) {
          setGameState({ money: state.money + 80 });
          addLog('✅ Принял работу! +$80');
          setAccepted([...accepted, 'job_offer']);
        } else {
          addLog('❌ Недостаточно здоровья!');
        }
      }
    },
    {
      id: 'investment',
      icon: '📈',
      title: 'Инвестиция',
      description: 'Вложить в дело. Может быть +200% или -100%',
      reward: 0,
      requirements: 'Деньги >= 500',
      risk: 'high',
      action: () => {
        if (state.money >= 500) {
          const success = Math.random() < 0.4;
          if (success) {
            setGameState({ money: state.money - 500 + 1500 });
            addLog('💰 ВЛОЖЕНИЕ ОКУПИЛОСЬ! +$1000');
          } else {
            setGameState({ money: state.money - 500 });
            addLog('⚠️ Вложение провалилось. -$500');
          }
          setAccepted([...accepted, 'investment']);
        } else {
          addLog('❌ Недостаточно денег!');
        }
      }
    },
    {
      id: 'trade_deal',
      icon: '🤝',
      title: 'Торговая сделка',
      description: 'Скупить и перепродать товар. +$150-250',
      reward: 200,
      requirements: 'Деньги >= 300',
      risk: 'medium',
      action: () => {
        if (state.money >= 300) {
          const gain = 150 + Math.random() * 100;
          setGameState({ money: state.money - 300 + gain });
          addLog(`✅ Сделка успешна! +$${Math.round(gain)}`);
          setAccepted([...accepted, 'trade_deal']);
        } else {
          addLog('❌ Недостаточно денег!');
        }
      }
    },
    {
      id: 'bounty_mission',
      icon: '🎯',
      title: 'Миссия',
      description: 'Привести уличного парня в офис. $200 + Риск',
      reward: 200,
      requirements: 'Здоровье > 60',
      risk: 'high',
      action: () => {
        if (state.health > 60) {
          const success = Math.random() < 0.6;
          if (success) {
            setGameState({ money: state.money + 200, health: Math.max(0, state.health - 10) });
            addLog('✅ Миссия выполнена! +$200');
          } else {
            setGameState({ health: Math.max(0, state.health - 30) });
            addLog('❌ Попал в ловушку! -30 здоровья');
          }
          setAccepted([...accepted, 'bounty_mission']);
        } else {
          addLog('❌ Недостаточно здоровья!');
        }
      }
    },
    {
      id: 'mentorship',
      icon: '👨‍🏫',
      title: 'Обучение навыку',
      description: 'Богатый человек учит бизнесу. +10 Интеллект',
      reward: 0,
      requirements: 'Мотивация >= 40',
      risk: 'low',
      action: () => {
        if (state.motivation >= 40) {
          setGameState({ intelligence: { ...state.intelligence, xp: state.intelligence.xp + 50 } });
          addLog('🎓 Обучение! +50 XP Интеллект');
          setAccepted([...accepted, 'mentorship']);
        } else {
          addLog('❌ Недостаточно мотивации!');
        }
      }
    }
  ], [state, accepted]);

  const getRiskColor = (risk: string) => {
    if (risk === 'low') return 'bg-green-900 border-green-700';
    if (risk === 'medium') return 'bg-yellow-900 border-yellow-700';
    return 'bg-red-900 border-red-700';
  };

  const getRiskEmoji = (risk: string) => {
    if (risk === 'low') return '✅';
    if (risk === 'medium') return '⚠️';
    return '🔴';
  };

  return (
    <div className="overflow-y-auto h-full flex flex-col">
      <div className="bg-gradient-to-r from-purple-900 to-purple-800 p-2 border-b border-purple-700">
        <div className="text-xs font-bold text-purple-300">🎯 ДНЕВНЫЕ ОФФЕРЫ</div>
        <div className="text-xs text-purple-200">День {state.day} - новые предложения!</div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {offers.map(offer => {
          const isAccepted = accepted.includes(offer.id);
          return (
            <button
              key={offer.id}
              onClick={offer.action}
              disabled={isAccepted}
              className={`w-full p-2.5 rounded-lg border text-left transition ${
                isAccepted
                  ? 'bg-green-900 border-green-700 opacity-60'
                  : getRiskColor(offer.risk) + ' hover:opacity-90 cursor-pointer'
              }`}
            >
              <div className="flex items-start gap-2">
                <span className="text-lg flex-shrink-0">{offer.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-xs flex items-center gap-1">
                    {offer.title}
                    {isAccepted && <span className="text-green-400">✓</span>}
                  </div>
                  <div className="text-xs text-gray-300 line-clamp-1">{offer.description}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {offer.requirements} {getRiskEmoji(offer.risk)} {offer.risk === 'high' ? 'Высокий риск' : offer.risk === 'medium' ? 'Средний риск' : 'Безопасно'}
                  </div>
                </div>
                {offer.reward > 0 && <div className="text-xs font-bold text-yellow-300 flex-shrink-0">+${offer.reward}</div>}
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-2 border-t border-gray-800 text-xs text-gray-400">
        💡 Офферы обновляются каждый день! Принимай лучшие!
      </div>
    </div>
  );
}
