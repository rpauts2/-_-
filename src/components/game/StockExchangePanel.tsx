

"use client";

import { useGame } from "@/contexts/GameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Rocket, Building, AlertTriangle, ArrowDown, ArrowUp, Banknote, Landmark, LineChart, CandlestickChart, TooltipProvider, Tooltip as UITooltip, TooltipTrigger, TooltipContent } from "lucide-react";
import { Separator } from "../ui/separator";
import { Company } from "@/lib/types";
import { Input } from "../ui/input";
import { useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { CartesianGrid, Line as RechartsLine, LineChart as RechartsLineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";


const IPOPanel = () => {
    const { state, performAction, isProcessing } = useGame();
    const { company } = state;

    if (!company) return null;

    const avgRevenueLastYear = company.revenueHistory.slice(-4).reduce((a, b) => a + b, 0) / (company.revenueHistory.slice(-4).length || 1);
    const lastNetProfit = company.netProfitHistory[company.netProfitHistory.length - 1] || 0;

    const canGoPublic = avgRevenueLastYear >= 500000 && lastNetProfit > 0;

    const handleIPO = () => {
        performAction({ id: 'ipo', cost: 0 } as any);
    }

    return (
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 border-blue-300 dark:border-blue-700">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Rocket /> Выход на Биржу (IPO)</CardTitle>
                <CardDescription>Сделайте вашу компанию публичной, продав 40% своих акций, чтобы привлечь инвестиции и начать торговлю.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-3 text-sm">
                    <h4 className="font-semibold">Условия для IPO:</h4>
                    <ul className="list-disc list-inside space-y-1">
                        <li className={avgRevenueLastYear >= 500000 ? "text-green-600" : "text-destructive"}>
                            Средняя выручка за год &gt; $500,000 (Сейчас: ${avgRevenueLastYear.toLocaleString('en-US', {maximumFractionDigits: 0})})
                        </li>
                        <li className={lastNetProfit > 0 ? "text-green-600" : "text-destructive"}>
                            Прибыль за последний квартал &gt; $0 (Сейчас: ${lastNetProfit.toLocaleString('en-US', {maximumFractionDigits: 0})})
                        </li>
                    </ul>
                </div>
                <Separator className="my-4"/>
                <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={!canGoPublic || isProcessing}
                    onClick={handleIPO}
                >
                    Провести IPO
                </Button>
                {!canGoPublic && <p className="text-xs text-center text-destructive mt-2">Ваша компания еще не готова к выходу на биржу.</p>}
            </CardContent>
        </Card>
    );
}


const CompanyTradeModal = ({ company, isOpen, onClose }: { company: Company | null, isOpen: boolean, onClose: () => void }) => {
    const { state, performAction, isProcessing } = useGame();
    const [amount, setAmount] = useState("100");
    const { toast } = useToast();

    if (!company) return null;

    const playerShares = state.portfolio?.[company.id]?.shares || 0;
    const playerSharePercentage = (playerShares / company.shares.total) * 100;

    const handleTrade = (type: 'buy' | 'sell') => {
        const numAmount = parseInt(amount, 10);
        if (isNaN(numAmount) || numAmount <= 0) {
            toast({ title: "Неверное количество", description: "Пожалуйста, введите корректное число акций.", variant: "destructive" });
            return;
        }

        performAction({
            id: 'trade_shares',
            payload: {
                companyId: company.id,
                tradeType: type,
                amount: numAmount,
            },
        } as any);
    }
    
    const handleAcquire = () => {
         performAction({
            id: 'acquire_company',
            payload: { companyId: company.id },
        } as any);
    }
    
    const canAcquire = !company.isPlayer && playerSharePercentage > 51;

    const numAmount = parseInt(amount, 10);
    const tradeCost = !isNaN(numAmount) ? company.shares.price * numAmount : 0;
    const canAffordBuy = state.money >= tradeCost && !isNaN(numAmount) && numAmount > 0;
    const canSell = playerShares >= (numAmount || 0) && !isNaN(numAmount) && numAmount > 0;
    
    const chartData = company.shares.priceHistory.map((price, index) => ({
      name: `T-${company.shares.priceHistory.length - index - 1}`,
      Цена: price,
    })).slice(-20);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-2xl"><Building /> {company.name}</DialogTitle>
                     <DialogDescription>
                        Ваша доля: {playerSharePercentage.toFixed(2)}% ({playerShares.toLocaleString()} акций)
                        <br />
                        <span className="text-muted-foreground">В продаже на рынке: {company.shares.onMarket.toLocaleString()} акций</span>
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <h4 className="font-semibold mb-2 text-center">История цены акции</h4>
                        <ChartContainer config={{}} className="h-[200px] w-full">
                            <RechartsLineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="hsl(var(--muted-foreground))" fontSize={12} unit="$" />
                                <Tooltip content={<ChartTooltipContent />} />
                                <RechartsLine type="monotone" dataKey="Цена" stroke="hsl(var(--primary))" dot={false} />
                            </RechartsLineChart>
                        </ChartContainer>
                    </div>
                    <Separator />
                    <div className="space-y-4 pt-4">
                        <div className="grid grid-cols-2 gap-4 items-end">
                            <div>
                                <label htmlFor={`amount-${company.id}`} className="text-xs text-muted-foreground">Количество акций</label>
                                <Input 
                                    id={`amount-${company.id}`}
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="100"
                                    min="1"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Button className="w-full" variant="outline" onClick={() => handleTrade('buy')} disabled={isProcessing || !canAffordBuy}>Купить за ${tradeCost.toLocaleString('en-US', {maximumFractionDigits: 0})}</Button>
                                {!company.isPlayer && <Button className="w-full" variant="destructive" onClick={() => handleTrade('sell')} disabled={isProcessing || !canSell}>Продать</Button>}
                            </div>
                        </div>
                        {canAcquire && (
                             <TooltipProvider>
                                <UITooltip>
                                    <TooltipTrigger asChild>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button className="w-full bg-amber-600 hover:bg-amber-700">
                                                    <Landmark className="mr-2 h-4 w-4"/> Поглотить компанию
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Поглотить {company.name}?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        Это действие необратимо. Компания {company.name} будет присоединена к вашей империи. Ее капитал и технологии станут вашими, а ваша компания вырастет.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Отмена</AlertDialogCancel>
                                                    <AlertDialogAction onClick={handleAcquire} disabled={isProcessing}>Да, поглотить</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Капитал: +${company.capital.toLocaleString()}</p>
                                        <p>Новые акции: +{Math.floor(state.company!.shares.total * 0.5).toLocaleString()} шт.</p>
                                    </TooltipContent>
                                </UITooltip>
                            </TooltipProvider>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

const PublicCompanyDashboard = () => {
    const { state } = useGame();
    const { company, competitors } = state;
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

    if (!company) return null;
    
    const allCompanies = [company, ...competitors].filter(c => c.isIPO);

    const getPriceChange = (stock: Company) => {
        if (stock.shares.priceHistory.length < 2) return 0;
        return stock.shares.price - stock.shares.priceHistory[stock.shares.priceHistory.length - 2];
    }

    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold">ФОНДОВАЯ БИРЖА</h3>
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2"><Banknote/> Ваш брокерский счет</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">${state.money.toLocaleString('en-US', {maximumFractionDigits: 0})}</p>
                    <p className="text-xs text-muted-foreground">Средства для покупки и продажи акций.</p>
                </CardContent>
            </Card>

            <Separator />
            
            <div>
                 <h4 className="font-bold text-center mb-4">Котировки</h4>
                 {allCompanies.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {allCompanies.map(stock => {
                            const priceChange = getPriceChange(stock);
                            const priceChangePercent = stock.shares.priceHistory.length > 1 ? (priceChange / stock.shares.priceHistory[stock.shares.priceHistory.length - 2]) * 100 : 0;
                            return (
                                <Card 
                                    key={stock.id}
                                    onClick={() => setSelectedCompany(stock)}
                                    className="cursor-pointer hover:border-primary transition-all"
                                >
                                    <CardHeader>
                                        <CardTitle className="text-base flex items-center gap-2">
                                            <CandlestickChart className="h-5 w-5"/>
                                            {stock.name}
                                        </CardTitle>
                                         <CardDescription>{stock.sectorId}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xl font-bold">${stock.shares.price.toFixed(2)}</p>
                                        <div className={cn("flex items-center text-xs font-semibold", priceChange > 0 ? 'text-green-500' : priceChange < 0 ? 'text-red-500' : 'text-muted-foreground')}>
                                             {priceChange > 0 && <ArrowUp className="h-3 w-3 mr-1" />}
                                             {priceChange < 0 && <ArrowDown className="h-3 w-3 mr-1" />}
                                             <span>{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-center text-sm text-muted-foreground">На бирже пока нет торгуемых компаний.</p>
                )}
            </div>
            
            <CompanyTradeModal company={selectedCompany} isOpen={!!selectedCompany} onClose={() => setSelectedCompany(null)} />
        </div>
    )
}

export default function StockExchangePanel() {
    const { state } = useGame();

    if (!state.company) {
        return <p className="text-center text-muted-foreground">Сначала нужно основать компанию.</p>;
    }

    if (!state.company.isIPO) {
        return <IPOPanel />;
    }
    
    return <PublicCompanyDashboard />;
}

    

    
