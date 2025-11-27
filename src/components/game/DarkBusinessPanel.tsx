
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useGame } from "@/contexts/GameContext";
import { BrainCircuit, Gem, PersonStanding, Warehouse } from "lucide-react";
import { Progress } from "../ui/progress";

const PartnershipInfo = () => {
    const { chooseDarkBusinessType, isProcessing, state } = useGame();
    
    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold">НОВЫЕ ВОЗМОЖНОСТИ</h3>
            <p className="text-sm text-center text-muted-foreground">Ваш коллега, заметив ваш потенциал, предлагает вам рискованный, но прибыльный путь. Вы можете заняться нелегальным бизнесом под его руководством.</p>
            
            {!state.hasDarkBusiness && (
                 <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">💰 Начать нелегальный бизнес</CardTitle>
                        <CardDescription>Быстрые, но рискованные деньги. Продажа наркотиков или оружия.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">Требования: $500 для старта, Харизма 2+, Психика 70+.</p>
                         <Button 
                            className="w-full mt-4" 
                            disabled={isProcessing || state.money < 500 || state.charisma.level < 2 || state.motivation < 70} 
                            onClick={() => chooseDarkBusinessType('select_dark')}
                         >
                            Выбрать этот путь
                         </Button>
                         { (state.money < 500 || state.charisma.level < 2 || state.motivation < 70) && <p className="text-xs text-destructive text-center mt-2">Вы не соответствуете требованиям.</p>}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}


const InitialBusinessChoice = () => {
    const { chooseDarkBusinessType, isProcessing } = useGame();
    
    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold">ВЫБЕРИТЕ СПЕЦИАЛИЗАЦИЮ В ТЕНЕВОМ МИРЕ</h3>
            <p className="text-sm text-center text-muted-foreground">Это разовое решение, которое определит ваш дальнейший путь в этом бизнесе.</p>
            
            <div className="grid md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">💊 Продажа Наркотиков</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-xs space-y-2 text-muted-foreground">
                            <li>Стартовая инвестиция: $500</li>
                            <li>Базовый доход: ~$120/ед.</li>
                            <li>Базовый риск рейда: 20%</li>
                            <li>Личный риск ареста: Средний</li>
                            <li>Требуемые курьеры: 2 чел./ед.</li>
                        </ul>
                         <Button className="w-full mt-4" disabled={isProcessing} onClick={() => chooseDarkBusinessType('drugs')}>Выбрать этот путь</Button>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">🔫 Продажа Оружия</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-xs space-y-2 text-muted-foreground">
                            <li>Стартовая инвестиция: $500</li>
                            <li>Базовый доход: ~$180/ед.</li>
                            <li>Базовый риск рейда: 15%</li>
                            <li>Личный риск ареста: Низкий</li>
                            <li>Требуемые курьеры: 1 чел./ед.</li>
                        </ul>
                        <Button className="w-full mt-4" disabled={isProcessing} onClick={() => chooseDarkBusinessType('weapons')}>Выбрать этот путь</Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

const BusinessDashboard = () => {
    const { state, buyBusinessInventory, hireCourier, workAsCourier, launderMoney, toggleBusinessPause, isProcessing } = useGame();
    const { darkBusinessType, darkBusinessInventory, darkBusinessCouriers, drugPrice, weaponPrice, taxRisk, isDarkBusinessPaused } = state;
    
    const product = darkBusinessType === 'drugs' ? 'Наркотики' : 'Оружие';
    const price = darkBusinessType === 'drugs' ? drugPrice : weaponPrice;

    const baseRaidRisk = darkBusinessType === 'drugs' ? 20 : 15;
    const inventoryRisk = (darkBusinessInventory || 0) * 1;
    const courierRisk = (darkBusinessCouriers || 0) * 2;
    const totalRaidRisk = baseRaidRisk + inventoryRisk + courierRisk;
    
    const isPaused = isDarkBusinessPaused;

    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold text-lg">📈 ВАШ ТЕНЕВОЙ БИЗНЕС: {product.toUpperCase()}</h3>
             {isPaused && <p className="text-center text-yellow-500 font-semibold animate-pulse">БИЗНЕС ПРИОСТАНОВЛЕН</p>}
            
            <div className="grid md:grid-cols-3 gap-4 text-center">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Инвентарь</CardTitle>
                        <CardDescription><Warehouse className="mx-auto h-6 w-6" /></CardDescription>
                    </CardHeader>
                    <CardContent className="font-bold text-2xl">
                        {darkBusinessInventory} ед.
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Курьеры</CardTitle>
                        <CardDescription><PersonStanding className="mx-auto h-6 w-6" /></CardDescription>
                    </CardHeader>
                    <CardContent className="font-bold text-2xl">
                        {darkBusinessCouriers} чел.
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Цена Продажи</CardTitle>
                        <CardDescription><Gem className="mx-auto h-6 w-6" /></CardDescription>
                    </CardHeader>
                    <CardContent className="font-bold text-2xl">
                        ${price}/ед.
                    </CardContent>
                </Card>
            </div>
            
            <Separator />

             <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold mb-2">Риски</h4>
                    <div className="space-y-3 text-sm">
                        <div>
                            <p>Риск рейда: {isPaused ? 0 : totalRaidRisk}%</p>
                            <Progress value={isPaused ? 0 : totalRaidRisk} indicatorClassName="bg-red-500" />
                        </div>
                         <div>
                            <p>Риск налоговой: {taxRisk}%</p>
                            <Progress value={taxRisk} indicatorClassName="bg-yellow-500" />
                        </div>
                    </div>
                </div>
                <div>
                     <h4 className="font-semibold mb-2">Действия</h4>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" onClick={buyBusinessInventory} disabled={isProcessing || state.actionsLeft <= 0 || isPaused}>Закупить Товар ($300)</Button>
                        <Button variant="outline" size="sm" onClick={hireCourier} disabled={isProcessing || state.actionsLeft <= 0 || isPaused}>Нанять Курьера ($500)</Button>
                        <Button variant="outline" size="sm" onClick={workAsCourier} disabled={isProcessing || state.actionsLeft <= 0 || isPaused}>Работать самому (+$150)</Button>
                        <Button variant="outline" size="sm" onClick={launderMoney} disabled={isProcessing || state.actionsLeft <= 0}>Отмыть деньги ($100)</Button>
                     </div>
                </div>
            </div>
            <Separator />
            <div className="text-center">
                 <Button variant={isPaused ? "default" : "destructive"} onClick={toggleBusinessPause} disabled={isProcessing}>
                    {isPaused ? 'Возобновить Бизнес' : 'Приостановить Бизнес'}
                 </Button>
            </div>

        </div>
    )
}

export default function DarkBusinessPanel() {
    const { state } = useGame();

    if (!state.metColleague) {
        // This case should ideally not be reached as the tab won't be visible.
        return <p className="text-center text-muted-foreground">Вы еще не встретили своего коллегу.</p>
    }

    if (!state.hasDarkBusiness) {
        return <PartnershipInfo />;
    }

    if (state.darkBusinessType === 'select_dark') {
        return <InitialBusinessChoice />;
    }
    
    return <BusinessDashboard />;
}
