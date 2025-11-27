"use client";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { GameAction } from "@/lib/types";
import { actions } from "@/lib/game-data";
import { Card, CardContent } from "@/components/ui/card";

const SocialActionDetail = ({ action }: { action: GameAction; }) => {
  const { state, performAction, isProcessing } = useGame();
  
  const requirementsMet = action.requirementsMet(state);
  const isDisabled = !requirementsMet || isProcessing || state.actionsLeft <= 0;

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
      </button>
      {!requirementsMet && <p className="text-xs text-destructive pl-7 mt-1">Требования не выполнены.</p>}
      <hr className="mt-4"/>
    </div>
  )
}

export default function SocialPanel() {
  const socialActions = actions.filter((a) => a.category === 'social');

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">🤝 СОЦИУМ</h2>
      <Card>
          <CardContent className="pt-6">
              {socialActions.map(action => (
                  <SocialActionDetail key={action.id} action={action} />
              ))}
          </CardContent>
      </Card>
    </div>
  );
}
