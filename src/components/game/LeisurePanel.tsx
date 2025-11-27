"use client";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { GameAction } from "@/lib/types";
import { actions } from "@/lib/game-data";
import { Card, CardContent } from "@/components/ui/card";

const LeisureAction = ({ action }: { action: GameAction }) => {
  const { state, performAction, isProcessing } = useGame();
  
  const requirementsMet = action.requirementsMet(state);
  const isDisabled = !requirementsMet || isProcessing || state.actionsLeft <= 0;

  let requirementText = '';
  if (!requirementsMet) {
      if (state.money < action.cost) {
          requirementText = 'Недостаточно денег';
      } else {
          requirementText = "Требования не выполнены";
      }
  }

  return (
    <div className="py-4">
      <button 
        className="text-left w-full disabled:opacity-50"
        onClick={() => performAction(action)}
        disabled={isDisabled}
      >
        <h3 className="font-bold text-lg">{action.name}</h3>
        <p className="text-sm text-muted-foreground pl-7">{action.description}</p>
        <div className="flex text-sm space-x-4 pl-7 text-muted-foreground">
            <span>Стоимость: ${action.cost}</span>
            {action.bonus && <span>Бонус: {action.bonus}</span>}
        </div>
      </button>
      {requirementText && <p className="text-xs text-destructive pl-7 mt-1">{requirementText}</p>}
      <hr className="mt-4"/>
    </div>
  );
};


export default function LeisurePanel() {
  const leisureActions = actions.filter(a => a.category === 'leisure');

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">🍸 ДОСУГ</h2>
      
      <Card>
        <CardContent className="pt-6">
          {leisureActions.map(action => (
            <LeisureAction key={action.id} action={action} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
