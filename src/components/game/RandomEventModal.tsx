"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { Separator } from "../ui/separator";
import { Bot, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { Card, CardContent } from "../ui/card";
import { AIStoryEvent } from "@/lib/types";

export default function RandomEventModal() {
  const { currentEvent, handleEventChoice, getAIAdvice, advice, isProcessing, clearAdvice } = useGame();

  const handleChoice = (choice: 'A' | 'B') => {
    handleEventChoice(choice);
  };
  
  const onOpenChange = (open: boolean) => {
    if (!open) {
      // For simplicity, we'll force a choice if the modal is closed.
      // Or just clear the event without consequences
      handleChoice('A'); // Default to option A if closed without choice
    }
  };

  const isAIEvent = currentEvent && 'isAI' in currentEvent && currentEvent.isAI;


  return (
    <Dialog open={!!currentEvent} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-primary text-xl">{currentEvent?.name}</DialogTitle>
          <DialogDescription>{currentEvent?.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-4">
          <Button variant="outline" className="w-full h-auto text-wrap text-left justify-start p-4" onClick={() => handleChoice('A')} disabled={isProcessing}>
            <ThumbsUp className="mr-3 h-4 w-4 flex-shrink-0" />
            {currentEvent?.optionA.text}
          </Button>
          <Button variant="outline" className="w-full h-auto text-wrap text-left justify-start p-4" onClick={() => handleChoice('B')} disabled={isProcessing}>
            <ThumbsDown className="mr-3 h-4 w-4 flex-shrink-0" />
            {currentEvent?.optionB.text}
          </Button>
        </div>

        <Separator />

        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-fuchsia-400"/>
                    <span>Совет от ИИ</span>
                </h3>
                {!advice && !isAIEvent && (
                    <Button size="sm" variant="ghost" onClick={getAIAdvice} disabled={isProcessing}>
                        <Bot className="mr-2 h-4 w-4" />
                        Получить совет
                    </Button>
                )}
            </div>
            {isProcessing && !advice && (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            )}
             {isAIEvent && (
                <p className="text-xs text-muted-foreground italic text-center">Это событие сгенерировано ИИ. Совет недоступен.</p>
            )}
            {advice && (
                <Card className="bg-muted/50 border-dashed">
                    <CardContent className="p-4 space-y-3 text-sm">
                       <div>
                         <p className="font-bold text-foreground">{advice.advice}</p>
                         <p className="text-muted-foreground mt-1">{advice.reasoning}</p>
                       </div>
                       <Button size="sm" variant="link" className="p-0 h-auto" onClick={clearAdvice}>Скрыть совет</Button>
                    </CardContent>
                </Card>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
