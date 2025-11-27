
"use client";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { GameAction } from "@/lib/types";
import { actions } from "@/lib/game-data";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Skull } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";


const ActionDetail = ({ action }: { action: GameAction; }) => {
  const { state, performAction, isProcessing } = useGame();
  const canAfford = state.money >= action.cost;
  const requirementsMet = action.requirementsMet(state);
  const isDisabled = !canAfford || !requirementsMet || isProcessing || state.actionsLeft <= 0;
  
  let riskText = "Низкий";
  if (action.id === 'begging' || action.id === 'random_work' || action.id === 'pickpocketing') riskText = "Средний";
  if (action.id === 'explore_ruins' || action.id === 'mugging' || action.id === 'steal_car') riskText = "Высокий";

  let prognosis = "";
  if(action.category === 'resource') {
    if(action.id === 'collect_bottles') prognosis = "$1–$5";
    if(action.id === 'begging') prognosis = "$0–$10";
    if(action.id === 'random_work') prognosis = "$15–$35";
    if(action.id === 'explore_ruins') prognosis = "$15–$50";
    if(action.id === 'pickpocketing') prognosis = "$5-$20";
    if(action.id === 'mugging') prognosis = "$20-$50";
    if(action.id === 'street_performance') prognosis = "$10–$50";
    if(action.id === 'steal_car') prognosis = "~$5000";
  }
  
  const handleClick = () => {
    performAction(action);
  }

  return (
    <div className="py-4">
      <button 
        className="text-left w-full disabled:opacity-50"
        onClick={handleClick}
        disabled={isDisabled}
      >
        <h3 className="font-bold text-lg">{action.name}</h3>
        <p className="text-sm text-muted-foreground pl-7">{action.description}</p>
        <div className="flex text-sm space-x-4 pl-7 text-muted-foreground">
          {(action.category === 'resource' || action.category === 'social') && <span>Риск: {riskText}.</span>}
          {prognosis && <span>Прогноз: {prognosis}.</span>}
        </div>
      </button>
      {!requirementsMet && <p className="text-xs text-destructive pl-7 mt-1">Требования не выполнены.</p>}
      <hr className="mt-4"/>
    </div>
  )
}

const SurvivalActions = () => {
    const { state } = useGame();
    const router = useRouter();
    const survivalActions = actions.filter(a => a.category === 'resource' && a.subCategory === 'survival');
    const canTryJob = state.hasPhone && state.hasPassport;
    const freelanceAction = actions.find(a => a.id === 'freelance_gig');

    return (
        <CardContent className="pt-0">
            {survivalActions.map(action => (
                <ActionDetail key={action.id} action={action} />
            ))}
             {freelanceAction && state.companions.find(c => c.id === 'colleague')?.isRecruited && (
                <>
                    <ActionDetail action={freelanceAction} />
                </>
            )}
            <div className="py-4">
                <button 
                    className="text-left w-full disabled:opacity-50"
                    onClick={() => router.push('/game/job-search')}
                    disabled={!canTryJob || state.hasJob}
                >
                    <h3 className="font-bold text-lg flex items-center gap-2"><Briefcase className="h-5 w-5"/> Попытаться устроиться в офис</h3>
                    <p className="text-sm text-muted-foreground pl-7">Попробовать пройти собеседование на должность клерка. Это ваш шанс на стабильную жизнь.</p>
                </button>
                {!canTryJob && !state.hasJob && <p className="text-xs text-destructive pl-7 mt-1">Требуется телефон и паспорт.</p>}
                {state.hasJob && <p className="text-xs text-green-600 pl-7 mt-1">Вы уже работаете.</p>}
                <hr className="mt-4"/>
            </div>
        </CardContent>
    );
};

const CrimeActions = () => {
  return (
    <CardContent className="pt-0">
        {actions.filter(a => a.subCategory === 'crime').map(action => (
            <ActionDetail key={action.id} action={action} />
        ))}
    </CardContent>
  )
}

export default function ActionsPanel() {
  
  const TABS = [
      { value: 'survival', label: 'Выживание', icon: Briefcase },
      { value: 'crime', label: 'Криминал', icon: Skull, className: 'text-destructive' },
  ]
  
  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">💰 ЗАРАБОТОК</h2>
      
        <Tabs defaultValue="survival" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                {TABS.map(tab => (
                    <TabsTrigger key={tab.value} value={tab.value} className={cn("gap-2", tab.className)}>
                        <tab.icon className="h-4 w-4" /> {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>
            <TabsContent value="survival" className="mt-6">
                <Card>
                    <SurvivalActions />
                </Card>
            </TabsContent>
             <TabsContent value="crime" className="mt-6">
                <Card>
                    <CrimeActions />
                </Card>
            </TabsContent>
        </Tabs>
    </div>
  );
}