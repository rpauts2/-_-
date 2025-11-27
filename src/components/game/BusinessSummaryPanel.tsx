
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGame } from "@/contexts/GameContext";
import { DollarSign, LineChart, PieChart, TrendingUp } from "lucide-react";
import { GameAction } from "@/lib/types";
import { useState } from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

const InvestmentPanel = () => {
    const { state, performAction, isProcessing } = useGame();
    const [amount, setAmount] = useState("100000");

    const handleInvest = () => {
        const numAmount = parseInt(amount, 10);
        if (isNaN(numAmount) || numAmount <= 0) return;
        
        if (state.money < numAmount) {
            alert("Недостаточно личных средств!");
            return;
        }

        performAction({
            id: 'invest_in_company',
            payload: { amount: numAmount }
        } as any);
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Инвестиции в компанию</CardTitle>
                <CardDescription>Перевести личные средства в капитал компании для финансирования улучшений и операций.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="flex-grow space-y-2">
                        <Label htmlFor="investment-amount">Сумма (У вас: ${state.money.toLocaleString('en-US', {maximumFractionDigits: 0})})</Label>
                        <Input 
                            id="investment-amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            min="1"
                        />
                    </div>
                    <Button onClick={handleInvest} disabled={isProcessing}>Инвестировать</Button>
                </div>
            </CardContent>
        </Card>
    )
}


export default function BusinessSummaryPanel() {
    const { state } = useGame();
    const { company } = state;

    if (!company) {
        return <p className="text-center text-muted-foreground">Нет данных о компании.</p>;
    }

    const lastRevenue = company.revenueHistory[company.revenueHistory.length - 1] || 0;
    const lastNetProfit = company.netProfitHistory[company.netProfitHistory.length - 1] || 0;
    const lastMarketShare = (company.marketShareHistory[company.marketShareHistory.length - 1] || 0) * 100;
    const companyValue = company.capital + (lastNetProfit > 0 ? lastNetProfit * 10 : 0);

    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold">СВОДКА: {company.name}</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2"><DollarSign /> Капитал</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">${company.capital.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2"><TrendingUp /> Выручка (за пер.)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">${lastRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2"><LineChart /> Прибыль (за пер.)</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <p className={`text-2xl font-bold ${lastNetProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ${lastNetProfit.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2"><PieChart /> Доля рынка</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{lastMarketShare.toFixed(2)}%</p>
                    </CardContent>
                </Card>
            </div>
             <Card className="col-span-full">
                <CardHeader>
                    <CardTitle>Общая оценка компании</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold text-center">${companyValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
                    <p className="text-xs text-muted-foreground text-center mt-1">(Оценка = Капитал + Прибыль x10)</p>
                </CardContent>
            </Card>

            <InvestmentPanel />
        </div>
    );
}
