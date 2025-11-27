'use client';

import type { GameState, Job } from '@/lib/types';
import { useGameStore } from '../../store';
import { jobs } from '@/lib/game-data';

export default function JobsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();

  const applyForJob = (job: Job) => {
    if (!job.requirements(state)) {
      addLog(`❌ Не соответствуешь требованиям: ${job.reqsText}`);
      return;
    }

    setGameState({
      hasJob: true,
      dailySalary: job.salary,
      jobApplication: { jobId: job.id, dayApplied: state.day } as any,
    });
    addLog(`✅ Получил работу: ${job.title}! Зарплата: $${job.salary}`);
  };

  const claimSalary = () => {
    if (state.dailySalary <= 0) return;
    setGameState({ money: state.money + state.dailySalary });
    addLog(`💰 Получил зарплату: $${state.dailySalary}`);
  };

  const quitJob = () => {
    setGameState({ hasJob: false, dailySalary: 0 });
    addLog('👋 Уволился с работы');
  };

  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      {/* Current Job */}
      {state.hasJob && (
        <div className="bg-gradient-to-r from-green-900 to-green-800 p-4 rounded-lg border border-green-700 space-y-2">
          <div className="text-sm font-semibold mb-2">💼 Текущая работа:</div>
          <div className="flex justify-between items-center bg-black/30 p-2 rounded">
            <span className="text-xs text-gray-300">Дневная зарплата:</span>
            <span className="text-lg font-bold text-yellow-300">${state.dailySalary}</span>
          </div>
          <button
            onClick={claimSalary}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded text-sm font-semibold transition"
          >
            💰 Получить зарплату
          </button>
          <button
            onClick={quitJob}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded text-sm font-semibold transition"
          >
            👋 Уволиться
          </button>
        </div>
      )}

      {/* Available Jobs */}
      <div className="space-y-2">
        <div className="text-sm font-semibold">📋 Доступные работы:</div>
        {jobs.map(job => {
          const canApply = job.requirements(state);
          return (
            <div
              key={job.id}
              className={`p-3 rounded-lg border ${
                canApply
                  ? 'bg-gray-800 border-gray-700 hover:border-gray-600 cursor-pointer'
                  : 'bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="font-semibold text-sm">{job.title}</div>
                <div className="text-lg font-bold text-yellow-300">${job.salary}</div>
              </div>
              <div className="text-xs text-gray-400 mb-2">
                ✓ {job.reqsText}
              </div>
              <button
                onClick={() => canApply && applyForJob(job)}
                disabled={!canApply}
                className={`w-full py-1 rounded text-xs font-semibold transition ${
                  canApply
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {canApply ? 'Устроиться' : 'Недоступна'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
