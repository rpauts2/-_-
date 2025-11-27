'use client';

import type { GameState, Job } from '@/lib/types';
import { useGameStore } from '../../store';
import { jobs } from '@/lib/game-data';
import { useState } from 'react';

export default function JobsPanel({ state }: { state: GameState }) {
  const { setGameState, addLog } = useGameStore();
  const [lastAppliedJob, setLastAppliedJob] = useState<string | null>(null);
  const [interviewResult, setInterviewResult] = useState<{ type: 'success' | 'failure'; job: string } | null>(null);

  const applyForJob = (job: Job) => {
    if (!job.requirements(state)) {
      addLog(`❌ Не соответствуешь требованиям: ${job.reqsText}`);
      return;
    }

    if (lastAppliedJob === job.id) {
      addLog(`⏳ Ты уже подал заявку на эту работу! Жди результатов.`);
      return;
    }

    // Случайный успех собеседования
    const successChance = Math.min(state.charisma.level * 10 + 40, 90); // 40-90% в зависимости от харизмы
    const success = Math.random() * 100 < successChance;

    if (success) {
      setGameState({
        hasJob: true,
        dailySalary: job.salary,
        jobApplication: { jobId: job.id, dayApplied: state.day } as any,
      });
      addLog(`🎉 СОБЕСЕДОВАНИЕ ПРОЙДЕНО! Получил работу: ${job.title}! Зарплата: $${job.salary}`);
      setInterviewResult({ type: 'success', job: job.title });
    } else {
      addLog(`😞 Собеседование не прошло. Попробуй еще раз или улучши харизму!`);
      setInterviewResult({ type: 'failure', job: job.title });
    }

    setLastAppliedJob(job.id);
    setTimeout(() => setLastAppliedJob(null), 2000); // Разблокировка через 2 секунды
    setTimeout(() => setInterviewResult(null), 3000); // Очистить результат через 3 секунды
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
      {/* Interview Result Alert */}
      {interviewResult && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg font-bold text-white shadow-lg animate-bounce z-50 ${
          interviewResult.type === 'success'
            ? 'bg-gradient-to-r from-green-600 to-green-700'
            : 'bg-gradient-to-r from-red-600 to-red-700'
        }`}>
          {interviewResult.type === 'success'
            ? `🎉 УСПЕХ! Ты нанят на работу ${interviewResult.job}!`
            : `😞 Неудача! Собеседование на ${interviewResult.job} не прошло!`}
        </div>
      )}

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
                disabled={!canApply || lastAppliedJob === job.id}
                className={`w-full py-1 rounded text-xs font-semibold transition ${
                  !canApply
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : lastAppliedJob === job.id
                    ? 'bg-purple-600 text-white animate-pulse cursor-wait'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {!canApply ? '❌ Недоступна' : lastAppliedJob === job.id ? '⏳ Собеседование...' : '🎤 Пройти собеседование'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
