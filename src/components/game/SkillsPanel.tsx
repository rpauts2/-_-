"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/contexts/GameContext";
import { Button } from "../ui/button";
import { Gem, Swords, Brain, Dumbbell, Star, BookOpen } from "lucide-react";

const SkillDisplay = ({ name, skill, icon, description, nextLevelBonus }: { name: string, skill: any, icon: React.ReactNode, description: string, nextLevelBonus: string }) => {
    const progressPercentage = (skill.xp / skill.xpToNextLevel) * 100;
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-3">
                    {icon}
                    <span>{name}: Уровень {skill.level}</span>
                </CardTitle>
                <p className="text-sm text-muted-foreground pt-1">{description}</p>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span>Прогресс</span>
                    <span>{Math.floor(skill.xp)} / {Math.floor(skill.xpToNextLevel)} XP</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
                <p className="text-xs text-primary mt-2">{nextLevelBonus}</p>
            </CardContent>
        </Card>
    );
};


export default function SkillsPanel() {
  const { state } = useGame();

  return (
    <div className="w-full max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">✨ Навыки и Развитие</h2>
        <div className="grid md:grid-cols-1 gap-6">
            <SkillDisplay 
                name="Ловкость" 
                skill={state.dexterity}
                icon={<Dumbbell className="h-6 w-6 text-green-500" />}
                description="Влияет на успех в физических действиях, таких как сбор ресурсов, кражи и уклонение от опасности."
                nextLevelBonus={`След. уровень: +5% шанс успеха и +$${state.dexterity.level + 1} к сбору ресурсов.`}
            />
            <SkillDisplay 
                name="Харизма" 
                skill={state.charisma}
                icon={<Star className="h-6 w-6 text-yellow-500" />}
                description="Определяет вашу способность убеждать, торговаться и выстраивать отношения. Полезна в попрошайничестве и бизнесе."
                nextLevelBonus={`След. уровень: +5% шанс успеха и +$${state.charisma.level + 1} к попрошайничеству.`}
            />
            <SkillDisplay 
                name="Интеллект" 
                skill={state.intelligence}
                icon={<Brain className="h-6 w-6 text-blue-500" />}
                description="Отвечает за способность к обучению, анализу и решению сложных задач. Ключевой навык для IT и афер."
                nextLevelBonus={`След. уровень: +5% шанс успеха в IT и снижение шанса на ошибку.`}
            />
        </div>
    </div>
  );
}
