"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useGame } from "@/contexts/GameContext";
import { StoredItem } from "@/lib/types";

export const StoragePanel = () => {
    const { state, transferMoneyToStorage, transferMoneyFromStorage, moveItemToStorage, moveItemFromStorage } = useGame();
    const [moneyAmount, setMoneyAmount] = useState('10');

    const handleMoneyToStorage = () => {
        const amount = parseFloat(moneyAmount);
        if (!isNaN(amount) && amount > 0) {
            transferMoneyToStorage(amount);
        }
    };

    const handleMoneyFromStorage = () => {
        const amount = parseFloat(moneyAmount);
        if (!isNaN(amount) && amount > 0) {
            transferMoneyFromStorage(amount);
        }
    };

    const renderItem = (item: StoredItem, from: 'inventory' | 'storage') => (
        <div key={item.id} className="flex items-center justify-between p-2 border-b">
            <span>{item.name} (x{item.quantity})</span>
            {from === 'inventory' ? (
                <Button size="sm" variant="outline" onClick={() => moveItemToStorage(item.id)}>В хранилище &gt;</Button>
            ) : (
                <Button size="sm" variant="outline" onClick={() => moveItemFromStorage(item.id)}>&lt; В инвентарь</Button>
            )}
        </div>
    );

    return (
        <div className="w-full max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">📦 ХРАНИЛИЩЕ</h2>
            <p className="text-center text-muted-foreground mb-6">Здесь ваши деньги и вещи в безопасности. Доступно только в хостеле.</p>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Управление Финансами</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4 items-end">
                        <div>
                            <p className="text-sm font-medium">В кармане: ${state.money.toFixed(2)}</p>
                            <p className="text-sm font-medium">В хранилище: ${state.storage.money.toFixed(2)}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                             <Label htmlFor="money-amount">Сумма</Label>
                             <Input 
                                id="money-amount" 
                                type="number" 
                                value={moneyAmount} 
                                onChange={(e) => setMoneyAmount(e.target.value)}
                                placeholder="10"
                             />
                             <div className="flex gap-2">
                                <Button size="sm" className="flex-1" onClick={handleMoneyToStorage}>В хранилище</Button>
                                <Button size="sm" className="flex-1" onClick={handleMoneyFromStorage}>Взять</Button>
                             </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Separator className="my-8" />

            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Ваш Инвентарь</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {state.inventory.length > 0 ? (
                            state.inventory.map(item => renderItem(item, 'inventory'))
                        ) : (
                            <p className="text-muted-foreground text-center">Ваш инвентарь пуст.</p>
                        )}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Содержимое Хранилища</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {state.storage.items.length > 0 ? (
                            state.storage.items.map(item => renderItem(item, 'storage'))
                        ) : (
                            <p className="text-muted-foreground text-center">Хранилище пусто.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
