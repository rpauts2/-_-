

"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useGame } from "@/contexts/GameContext";
import { businessSectors, actions } from "@/lib/game-data";
import { BusinessSectorId, Company, GameAction, CompanyMetrics } from "@/lib/types";
import { DollarSign, Factory, ShoppingCart, TestTube2, TowerControl, Users, Warehouse, Building, Star, TrendingUp, Gem, User, Heart, Settings, Palette } from "lucide-react";
import { useState } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Slider } from "../ui/slider";
import MarketPanel from "./MarketPanel";

const SectorSelection = () => {
    const { state, performAction, isProcessing } = useGame();
    const [selectedSector, setSelectedSector] = useState<BusinessSectorId | null>(null);
    const [investment, setInvestment] = useState(businessSectors.retail.initialInvestment.toString());

    const handleStartBusiness = () => {
        if (!selectedSector) return;
        const sector = businessSectors[selectedSector];
        const amount = parseInt(investment, 10);
        if (isNaN(amount) || amount < sector.initialInvestment) {
            alert(`Минимальная инвестиция: $${sector.initialInvestment.toLocaleString('en-US')}`);
            return;
        }
        if (state.money < amount) {
            alert("Недостаточно денег!");
            return;
        }

        performAction({
            id: 'start_business',
            payload: {
                sectorId: selectedSector,
                investment: amount,
            }
        } as any);
    }
    
    const ICONS = {
        retail: ShoppingCart,
        tech: TestTube2,
        energy: Factory,
        utilities: TowerControl,
    }

    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold">ОТКРЫТЬ СВОЕ ДЕЛО</h3>
            <p className="text-sm text-center text-muted-foreground">Выберите сектор для своего первого бизнеса. Это определит вашу стартовую компанию, уникальные риски и возможности для роста.</p>

            <div className="grid md:grid-cols-2 gap-4">
                {Object.values(businessSectors).map(sector => {
                    const Icon = ICONS[sector.id];
                    return (
                        <Card 
                            key={sector.id} 
                            className={`cursor-pointer transition-all ${selectedSector === sector.id ? 'border-primary ring-2 ring-primary' : ''}`}
                            onClick={() => {
                                setSelectedSector(sector.id);
                                setInvestment(sector.initialInvestment.toString());
                            }}
                        >
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Icon /> {sector.name}</CardTitle>
                                <CardDescription>Мин. инвестиция: ${sector.initialInvestment.toLocaleString('en-US')}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li><span className="font-semibold">Главный Фактор:</span> {sector.mainFactor}</li>
                                    <li><span className="font-semibold">Лимит наценки:</span> x{sector.markupLimit}</li>
                                    <li><span className="font-semibold">Ключевой отдел:</span> {sector.keyDepartment}</li>
                                    <li><span className="font-semibold">Уникальный риск:</span> {sector.uniqueRisk}</li>
                                </ul>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            {selectedSector && (
                <Card>
                    <CardHeader>
                        <CardTitle>Первоначальные инвестиции</CardTitle>
                        <CardDescription>Эти деньги станут стартовым капиталом вашей компании.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Label htmlFor="investment">Сумма инвестиций (у вас: ${state.money.toLocaleString('en-US')})</Label>
                        <Input 
                            id="investment"
                            type="number"
                            value={investment}
                            onChange={(e) => setInvestment(e.target.value)}
                            min={businessSectors[selectedSector].initialInvestment}
                        />
                         <Button 
                            className="w-full" 
                            disabled={isProcessing || !investment}
                            onClick={handleStartBusiness}
                         >
                            Инвестировать и начать
                         </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}

const MetricImprovement = ({ metricName, icon, value, description, actionId }: { metricName: string, icon: React.ReactNode, value: number, description: string, actionId: 'hire_staff' | 'improve_service' | 'improve_interior' | 'improve_assortment' }) => {
    const { state, performAction, isProcessing } = useGame();
    
    const baseCost = {
        hire_staff: 100000,
        improve_service: 120000,
        improve_interior: 150000,
        improve_assortment: 200000,
    };
    const cost = Math.floor(baseCost[actionId] * Math.pow(1.15, value / 5));

    const canPerform = state.company ? state.company.capital >= cost : false;

    const action = actions.find(a => a.id === actionId);

    if (!action) return null;

    const handleClick = () => {
        performAction({ ...action, cost: cost } as GameAction);
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">{icon} {metricName}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Текущий уровень</span>
                    <span className="font-bold">{value}/100</span>
                </div>
                <Progress value={value} />
                <p className="text-xs text-muted-foreground mt-2 mb-4 h-10">{description}</p>
                <Button 
                    className="w-full" 
                    disabled={isProcessing || !canPerform} 
                    onClick={handleClick}
                >
                    Улучшить за ${cost.toLocaleString('en-US')}
                </Button>
                 {!canPerform && <p className="text-xs text-destructive text-center mt-2">Недостаточно капитала в компании.</p>}
            </CardContent>
        </Card>
    )
}


const BusinessDashboard = () => {
    const { state, performAction, isProcessing } = useGame();
    const company = state.company;

    if (!company) return null;
    
    const buyPremiseAction = actions.find(a => a.id === 'buy_premise');

    return (
        <div className="space-y-6">
             {buyPremiseAction && !company.hasPremise && (
                <Card className="col-span-2">
                     <CardHeader>
                        <CardTitle>Шаг 1: Приобретение помещения</CardTitle>
                        <CardDescription>Вашему бизнесу нужна база для операций.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Button 
                            className="w-full"
                            size="lg"
                            onClick={() => performAction(buyPremiseAction)}
                            disabled={isProcessing || (company.capital < buyPremiseAction.cost)}
                        >
                            <Building className="mr-2 h-5 w-5"/>
                            {buyPremiseAction.name} (${buyPremiseAction.cost.toLocaleString('en-US')})
                        </Button>
                        {(company.capital < buyPremiseAction.cost) && <p className="text-center text-destructive mt-2 text-sm">Недостаточно капитала компании.</p>}
                    </CardContent>
                </Card>
            )}

            {company.hasPremise && (
                <>
                    <MarketPanel />
                    <Separator />
                    <h3 className="text-center font-bold pt-4">ОСНОВНЫЕ УЛУЧШЕНИЯ</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                        <MetricImprovement 
                            metricName="Персонал"
                            icon={<User />}
                            value={company.metrics.personnel}
                            description="Квалификация и количество сотрудников. Влияет на скорость и качество обслуживания."
                            actionId="hire_staff"
                        />
                         <MetricImprovement 
                            metricName="Обслуживание"
                            icon={<Heart />}
                            value={company.metrics.service}
                            description="Вежливость, скорость. Влияет на Лояльность Клиентов. Улучшается обучением персонала."
                             actionId="improve_service"
                        />
                         <MetricImprovement 
                            metricName="Интерьер"
                            icon={<Palette />}
                            value={company.metrics.interior}
                            description="Уют, чистота, удобство. Влияет на Средний Чек и Привлечение."
                             actionId="improve_interior"
                        />
                         <MetricImprovement 
                            metricName="Ассортимент"
                            icon={<Gem />}
                            value={company.metrics.assortment}
                            description="Широта и уникальность товаров/услуг. Влияет на Объем Продаж."
                             actionId="improve_assortment"
                        />
                    </div>
                </>
            )}
        </div>
    )
}


export default function LegalBusinessPanel() {
    const { state } = useGame();
    
    if (!state.company) {
        return <SectorSelection />;
    }
    
    return <BusinessDashboard />;
}
