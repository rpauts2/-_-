'use client';

import type { GameState, Skill } from '@/lib/types';

function SkillBar({ name, skill, icon }: { name: string; skill: Skill; icon: string }) {
  const progress = (skill.xp % skill.xpToNextLevel) / skill.xpToNextLevel * 100;
  
  return (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-semibold">
          {icon} {name}
        </span>
        <span className="text-sm bg-blue-600 px-2 py-1 rounded">Ур. {skill.level}</span>
      </div>
      <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-xs text-gray-400">
        {Math.round(skill.xp % skill.xpToNextLevel)} / {Math.round(skill.xpToNextLevel)} XP до уровня {skill.level + 1}
      </div>
    </div>
  );
}

export default function SkillsPanel({ state }: { state: GameState }) {
  return (
    <div className="overflow-y-auto h-full p-4 space-y-3">
      <SkillBar name="Ловкость" skill={state.dexterity} icon="🎯" />
      <SkillBar name="Харизма" skill={state.charisma} icon="💬" />
      <SkillBar name="Интеллект" skill={state.intelligence} icon="🧠" />
    </div>
  );
}
