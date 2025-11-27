
"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGame } from "@/contexts/GameContext";

export default function GiftModal() {
  const { activeGift, closeGiftModal } = useGame();

  if (!activeGift) {
    return null;
  }

  return (
    <Dialog open={!!activeGift} onOpenChange={(open) => !open && closeGiftModal()}>
      <DialogContent className="sm:max-w-md bg-background text-foreground border-primary">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">🎁 Подарок от Васька!</DialogTitle>
          <DialogDescription className="text-center pt-2">{activeGift.title}</DialogDescription>
        </DialogHeader>
        <div className="my-4 text-center">
            <p className="text-muted-foreground">{activeGift.description}</p>
        </div>
        <DialogFooter>
          <Button className="w-full" onClick={closeGiftModal}>Продолжить</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
