
"use client";

import { useGame } from "@/contexts/GameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Slider } from "../ui/slider";
import { useState } from "react";

export default function MarketPanel() {
    const { state, performAction } = useGame();
    const { company } = state;
    const [localPriceMultiplier, setLocalPriceMultiplier] = useState(company?.priceMultiplier || 1.2);

    if (!company) {
        return <p className="text-center text-muted-foreground">Нет данных о компании.</p>;
    }
    
    const handlePriceChange = (value: number[]) => {
        const newPriceMultiplier = value[0];
        setLocalPriceMultiplier(newPriceMultiplier);
    }

    const handlePriceCommit = (value: number[]) => {
        const newPriceMultiplier = value[0];
         performAction({
            id: 'set_markup',
            payload: { value: newPriceMultiplier }
        } as any);
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Ценовая Политика</CardTitle>
                    <CardDescription>Установите торговую наценку для вашей продукции. Высокая наценка увеличивает маржу, но снижает привлекательность для клиентов.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col space-y-4">
                        <div className="flex justify-between font-bold text-lg">
                             <span>x1.0</span>
                             <span className="text-primary">x{localPriceMultiplier.toFixed(2)}</span>
                             <span>x1.5</span>
                        </div>
                        <Slider 
                            defaultValue={[company.priceMultiplier]} 
                            value={[localPriceMultiplier]}
                            min={1.0} 
                            max={1.5} 
                            step={0.01}
                            onValueChange={handlePriceChange}
                            onValueCommit={handlePriceCommit}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
