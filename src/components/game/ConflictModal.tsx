"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGame } from "@/contexts/GameContext";
import { Swords, Shield, Coins, Mic, Megaphone } from "lucide-react";
import { Separator } from "../ui/separator";

export default function ConflictModal() {
  const { state, handleConflictChoice, closeConflict, isProcessing } = useGame();
  const { activeConflict } = state;

  if (!activeConflict) {
    return null;
  }

  const { event, stage, resultLog } = activeConflict;
  
  const getIcon = (id: 'fight' | 'run' | 'pay' | 'talk' | 'bluff') => {
      switch(id) {
          case 'fight': return <Swords className="mr-3 h-4 w-4 flex-shrink-0" />;
          case 'run': return <Shield className="mr-3 h-4 w-4 flex-shrink-0" />;
          case 'pay': return <Coins className="mr-3 h-4 w-4 flex-shrink-0" />;
          case 'talk': return <Mic className="mr-3 h-4 w-4 flex-shrink-0" />;
          case 'bluff': return <Megaphone className="mr-3 h-4 w-4 flex-shrink-0" />;
      }
  }

  return (
    <Dialog open={!!activeConflict} onOpenChange={(open) => !open && stage === 'result' && closeConflict()}>
      <DialogContent 
        className="sm:max-w-md bg-background text-foreground border-destructive"
        hideCloseButton={stage !== 'result'}
        onInteractOutside={stage === 'intro' ? (e) => e.preventDefault() : undefined}
      >
        {stage === 'intro' && (
          <>
            <DialogHeader className="text-center">
              <DialogTitle className="text-3xl font-bold text-destructive animate-pulse">
                <Swords className="inline-block h-8 w-8 mr-2" /> {event.name}
              </DialogTitle>
              <DialogDescription className="text-base pt-2">{event.description}</DialogDescription>
            </DialogHeader>
            <Separator />
             <div className="text-center text-sm text-muted-foreground">
                <p>Ваше Здоровье: {Math.floor(state.health)}/100. Ваша Ловкость: Ур. {state.dexterity.level}.</p>
                <p>Противники: {event.opponents.name} ({event.opponents.count} чел.)</p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-2 my-4">
              {event.choices.map((choice) => {
                const canChoose = choice.requirements(state);
                return (
                  <Button
                    key={choice.id}
                    variant="outline"
                    className="h-auto text-wrap"
                    onClick={() => handleConflictChoice(choice)}
                    disabled={!canChoose || isProcessing}
                  >
                    <div className="flex items-center">
                        {getIcon(choice.id as any)}
                        <div>
                            <p className="font-bold">{choice.text}</p>
                            {!canChoose && <p className="text-xs text-muted-foreground">({choice.reqsText})</p>}
                        </div>
                    </div>
                  </Button>
                );
              })}
            </div>
          </>
        )}
        {stage === 'result' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center">РЕЗУЛЬТАТ КОНФЛИКТА</DialogTitle>
            </DialogHeader>
            <div className="my-4 text-center">
              <p>{resultLog}</p>
            </div>
            <DialogFooter>
              <Button className="w-full" onClick={closeConflict}>Продолжить</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
