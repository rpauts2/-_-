"use client";

import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { jobs } from "@/lib/game-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Separator } from "../ui/separator";

export default function JobSearchPanel() {
  const { state, attemptInterview, isProcessing } = useGame();

  const officeJob = jobs.find(j => j.id === 'clerk');
  if (!officeJob) {
      return <p>Ошибка: Офисная работа не найдена.</p>;
  }

  const canAttempt = officeJob.requirements(state);
  const cooldownActive = state.interviewCooldownUntil > state.day;
  const cooldownDaysLeft = state.interviewCooldownUntil - state.day;
  
  const reqs = [
      { met: state.hasPassport, text: "Паспорт" },
      { met: state.hasRentedApartment || state.hasApartment, text: "Собственное или арендованное жилье" },
      { met: !!state.hasDiploma, text: "Диплом о высшем образовании" },
      { met: state.charisma.level >= 5, text: "Харизма >= 5" },
      { met: state.motivation >= 70, text: "Психика >= 70" },
  ];
  
  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">👔 СОБЕСЕДОВАНИЕ НА ОФИСНУЮ РАБОТУ</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>{officeJob.title}</CardTitle>
          <CardDescription>Зарплата: ${officeJob.salary} / день (Пассивный доход)</CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm">Это ваш шанс вырваться с улицы. Успешное прохождение собеседования обеспечит вам стабильный доход и новую жизнь.</p>
            <Separator className="my-4" />
            <div>
                <h4 className="font-semibold mb-2">Требования:</h4>
                <ul className="list-disc list-inside text-sm space-y-1">
                    {reqs.map(r => (
                        <li key={r.text} className={`${r.met ? 'text-green-500' : 'text-destructive'}`}>
                           {r.met ? '✓' : '✗'} {r.text}
                        </li>
                    ))}
                </ul>
            </div>
             <Separator className="my-4" />
             {cooldownActive ? (
                 <p className="text-center text-destructive font-bold my-4">
                    Вы провалили последнее собеседование. Следующая попытка будет доступна через: {cooldownDaysLeft} д.
                </p>
             ) : (
                <Button 
                    className="w-full mt-4"
                    size="lg"
                    onClick={() => attemptInterview(officeJob)} 
                    disabled={isProcessing || !canAttempt || state.actionsLeft <= 0}
                >
                    Пройти собеседование
                </Button>
             )}
             {!canAttempt && !cooldownActive && (
                <p className="text-center text-muted-foreground mt-2 text-sm">Вы не соответствуете всем требованиям.</p>
             )}
        </CardContent>
      </Card>
    </div>
  );
}
