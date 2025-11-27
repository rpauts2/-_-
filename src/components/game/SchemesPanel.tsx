
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useGame } from "@/contexts/GameContext";
import { schemes } from "@/lib/game-data";
import { SchemeId, SchemeNode } from "@/lib/types";
import { AlertTriangle, Briefcase, ChevronsRight, Crown, DollarSign, FileText, Gauge, Hourglass, Landmark, Network, Pickaxe, PiggyBank, Search, ShieldCheck, TrendingUp, UserCheck, Users, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { useToast } from "@/hooks/use-toast";
import LaunderingNetworkArchitect from "./LaunderingNetworkArchitect";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import DarkBusinessPanel from "./DarkBusinessPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

//-////////////////////////////////////////////////////////////////
// SCHEME SELECTION
//-////////////////////////////////////////////////////////////////

const SchemeSelection = () => {
    const { state, startScheme, isProcessing } = useGame();
    const schemeList = Object.values(schemes);

    return (
        <div className="space-y-6">
            <h3 className="text-center font-bold">ВЫБОР АФЕРЫ</h3>
            <p className="text-sm text-center text-muted-foreground">Каждая афера — это многоэтапный проект с уникальной механикой. Провал может стоить вам всего.</p>

            <div className="grid md:grid-cols-3 gap-4">
                {schemeList.map(scheme => {
                    const canStart = (scheme.requiredSkill === 'intelligence' ? (state.intelligence?.level || 0) >= scheme.requiredSkillLevel : (state.charisma?.level || 0) >= scheme.requiredSkillLevel) && !state.activeScheme?.isActive;
                    return (
                         <Card key={scheme.id}>
                            <CardHeader>
                                <CardTitle className="text-lg">{scheme.name}</CardTitle>
                                <CardDescription>Навык: {scheme.requiredSkill === 'intelligence' ? 'Интеллект' : 'Харизма'} (Ур. {scheme.requiredSkillLevel}+)</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xs text-muted-foreground mb-4">{scheme.description}</p>
                                <Button className="w-full mt-4" disabled={isProcessing || !canStart} onClick={() => startScheme(scheme.id)}>Начать подготовку (3 ОД)</Button>
                                {!canStart && <p className="text-xs text-destructive text-center mt-2">Вы не соответствуете требованиям.</p>}
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}

const CancelSchemeButton = () => {
    const { cancelScheme, isProcessing } = useGame();

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="w-full mt-4">
                    <XCircle className="mr-2 h-4 w-4"/>
                    Отменить Аферу
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Вы уверены, что хотите отменить аферу?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Весь прогресс будет потерян, и вы ничего не получите. Это действие необратимо.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Оставить</AlertDialogCancel>
                    <AlertDialogAction onClick={cancelScheme} disabled={isProcessing}>Отменить Аферу</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}


//-////////////////////////////////////////////////////////////////
// SCHEME DASHBOARDS
//-////////////////////////////////////////////////////////////////

const PonziSchemeDashboard = () => {
    const { state, advanceSchemeNode, isProcessing } = useGame();
    const scheme = state.activeScheme;
    const schemeInfo = schemes.ponzi;
    
    if (!scheme || scheme.schemeId !== 'ponzi') return null;

    const payoutAmount = (scheme.ponzi_capital || 0) * 0.1;

    const isNodeCompletedThisWeek = (id: string) => {
      if (id === 'ponzi_2_payout') {
        return scheme.ponzi_hasPaidThisWeek;
      }
      return scheme.completedNodes.includes(id);
    }

    return (
        <div className="space-y-6 p-4 rounded-lg bg-gradient-to-br from-amber-50 to-red-100 dark:from-yellow-900/30 dark:to-red-900/30 border border-amber-300 dark:border-yellow-700">
            <h3 className="text-center font-bold text-2xl text-amber-800 dark:text-amber-300">СХЕМА ПОНЦИ</h3>
            <div className="grid md:grid-cols-2 gap-4">
                <Card className="bg-background/70">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>{schemeInfo.uniqueResourceNames.panic}</span>
                            <span className={cn("font-bold", (scheme.ponzi_panicMeter || 0) > 70 ? "text-red-500" : "text-amber-600")}>{scheme.ponzi_panicMeter?.toFixed(0) || 0}%</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Progress value={scheme.ponzi_panicMeter} indicatorClassName="bg-gradient-to-r from-yellow-400 to-red-600" />
                    </CardContent>
                </Card>
                 <Card className="bg-background/70">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>{schemeInfo.uniqueResourceNames.capital}</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                         <p className="text-2xl font-bold text-green-600">${scheme.ponzi_capital?.toLocaleString() || 0}</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                {schemeInfo.nodes.map(node => {
                    const isDisabled = isProcessing || state.actionsLeft < node.apCost || (node.id === 'ponzi_2_payout' && state.money < payoutAmount) || (node.id === 'ponzi_finale' && (scheme.ponzi_payoutCycles || 0) < 3);
                    const isCompleted = isNodeCompletedThisWeek(node.id);
                    
                    const icons = {
                        ponzi_1_launch: <TrendingUp />, ponzi_2_payout: <DollarSign />, ponzi_3_attract: <Users />,
                        ponzi_4_obfuscate: <FileText />, ponzi_5_rumors: <Network />, ponzi_finale: <ShieldCheck />
                    }
                    
                    let nodeDescription = node.description;
                    if(node.id === 'ponzi_2_payout') nodeDescription = `Выплатить проценты старым инвесторам ($${payoutAmount.toLocaleString()}), чтобы поддержать доверие. Обязательно раз в неделю.`;


                    return (
                        <Card key={node.id} className={cn("transition-all", isCompleted && node.id !== 'ponzi_2_payout' && "bg-muted/50 opacity-60")}>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">{icons[node.id as keyof typeof icons]} {node.name}</CardTitle>
                                <CardDescription>{node.apCost > 0 ? `${node.apCost} ОД` : 'Еженедельно'} / Навык: {node.skill}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xs text-muted-foreground mb-4">{nodeDescription}</p>
                                {!isCompleted && (
                                     <Button className="w-full" size="sm" onClick={() => advanceSchemeNode(node.id, true)} disabled={isDisabled}>
                                        Выполнить
                                    </Button>
                                )}
                                {isCompleted && node.id === 'ponzi_2_payout' && (
                                     <Button className="w-full" size="sm" disabled={true}>
                                        Выплачено на этой неделе
                                    </Button>
                                )}
                                 {isCompleted && node.id !== 'ponzi_2_payout' && (
                                     <Button className="w-full" size="sm" variant="ghost" disabled={true}>
                                        Этап завершен
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
            <CancelSchemeButton />
        </div>
    )
}

const InsiderTradingDashboard = () => {
    const { state, advanceSchemeNode, isProcessing } = useGame();
    const { toast } = useToast();
    const scheme = state.activeScheme;
    const schemeInfo = schemes.insider_trading;

    if (!scheme || scheme.schemeId !== 'insider_trading') return null;

    const daysPassed = state.day - scheme.dayStarted;

    const isNodeCompleted = (id: string) => scheme.completedNodes.includes(id);

    const handleNodeClick = (nodeId: string) => {
        advanceSchemeNode(nodeId, true);
    }
    
    const getNodeState = (node: SchemeNode) => {
        const isCompleted = isNodeCompleted(node.id);
        if (isCompleted) {
            return { isDisabled: true, requirementText: null };
        }
        
        const hasAP = state.actionsLeft >= node.apCost;
        if (!hasAP) {
            return { isDisabled: true, requirementText: `Требуется ОД: ${node.apCost}` };
        }

        let isDisabled = false;
        let requirementText: string | null = null;
        
        switch(node.id) {
            case 'insider_2_breach':
            case 'insider_3_intercept':
                if (daysPassed < 1) {
                    isDisabled = true;
                    requirementText = 'Источник готовит почву. Доступно завтра.';
                }
                if (scheme.lastBreachAttemptDay === state.day) {
                    isDisabled = true;
                    requirementText = 'Вы уже пытались сегодня. Доступно завтра.';
                }
                break;
            case 'insider_4_synthesis':
                if (!isNodeCompleted('insider_2_breach') || !isNodeCompleted('insider_3_intercept')) {
                    isDisabled = true;
                    requirementText = 'Требуются данные от взлома и перехвата.';
                }
                break;
            case 'insider_finale':
                if (!isNodeCompleted('insider_4_synthesis')) {
                    isDisabled = true;
                    requirementText = 'Требуется синтезированная информация.';
                }
                break;
        }

        return { isDisabled: isDisabled || isProcessing, requirementText };
    }


    return (
        <>
            <div className="space-y-6 p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-300 dark:border-blue-700">
                <h3 className="text-center font-bold text-2xl text-blue-800 dark:text-blue-300">ИНСАЙДЕРСКАЯ ТОРГОВЛЯ</h3>
                 <div className="grid md:grid-cols-2 gap-4">
                     <Card className="bg-background/70">
                        <CardHeader>
                            <CardTitle className="text-sm flex items-center justify-center gap-2"><Hourglass className="h-5 w-5" />{schemeInfo.uniqueResourceNames.timer}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                            <p className={cn("text-3xl font-bold", (scheme.insider_windowTimer || 0) < 3 ? "text-red-500" : "text-blue-600")}>{scheme.insider_windowTimer || 0} дней</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-background/70">
                        <CardHeader>
                            <CardTitle className="text-sm flex items-center justify-center gap-2"><TrendingUp className="h-5 w-5" />{schemeInfo.uniqueResourceNames.quality}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                             <p className="text-3xl font-bold text-green-600">x{(scheme.insider_quality || 0).toFixed(2)}</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-2">
                    {schemeInfo.nodes.map(node => {
                        const { isDisabled, requirementText } = getNodeState(node);
                        const isCompleted = isNodeCompleted(node.id);

                         const icons = {
                            insider_1_source: <UserCheck />, insider_2_breach: <Pickaxe />, insider_3_intercept: <Search />,
                            insider_4_synthesis: <Briefcase />, insider_finale: <Crown />
                        }

                        return (
                            <Card key={node.id} className={cn("transition-all", isCompleted && "bg-muted/50 opacity-60")}>
                                 <CardContent className="pt-6">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h4 className="font-bold flex items-center gap-2">{icons[node.id as keyof typeof icons]} {node.name} ({node.apCost} ОД)</h4>
                                            <p className="text-xs text-muted-foreground">{node.description}</p>
                                             {requirementText && <p className="text-xs text-destructive mt-1">{requirementText}</p>}
                                        </div>
                                        {!isCompleted && <Button size="sm" onClick={() => handleNodeClick(node.id)} disabled={isDisabled}>Выполнить</Button>}
                                        {isCompleted && <Button variant="ghost" size="sm" disabled>Завершено</Button>}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
                <CancelSchemeButton />
            </div>
        </>
    )
}

const TaxFraudDashboard = () => {
    const { state, advanceSchemeNode, isProcessing } = useGame();
    const { toast } = useToast();
    const [showLaunderingGame, setShowLaunderingGame] = useState(false);
    const scheme = state.activeScheme;
    const schemeInfo = schemes.tax_fraud;

    if (!scheme || scheme.schemeId !== 'tax_fraud') return null;

    const handleGameEnd = (result: any) => {
        setShowLaunderingGame(false);
        if(result.finalStatus === "Сброс игры.") return;

        toast({
            title: result.success ? "УСПЕХ" : "ПРОВАЛ",
            description: result.finalMessage,
            variant: result.success ? "default" : "destructive"
        });

        advanceSchemeNode('tax_2_transfer', result.success, {
            launderedAmount: result.playerCut,
            evidenceIncrease: result.complexity / 2,
            riskIncrease: result.risk
        });
    };

    const handleNodeClick = (nodeId: string) => {
        if (nodeId === 'tax_2_transfer') {
            setShowLaunderingGame(true);
        } else {
            advanceSchemeNode(nodeId, true);
        }
    };
    
    const playerStateForMinigame = {
        intellect: state.intelligence.level,
        planningPoints: 7, 
        moneyToLaunder: 2000000,
    };

    const isNodeBlocked = (nodeId: string): { blocked: boolean, reason: string | null } => {
        if (!scheme) return { blocked: true, reason: 'Афера не активна' };
        
        // This is a special case for the repeatable bribe action
        const isCompleted = scheme.completedNodes.includes(nodeId) && nodeId !== 'tax_4_bribe';

        if (isCompleted) {
             return { blocked: true, reason: 'Этап уже выполнен в этом цикле.' };
        }

        switch (nodeId) {
            case 'tax_1_shell':
                 if (scheme.completedNodes.includes('tax_2_transfer')) {
                     return { blocked: false, reason: null }; // Can create new shells after a transfer
                 }
                break;
            case 'tax_2_transfer':
                if (!scheme.completedNodes.includes('tax_1_shell')) return { blocked: true, reason: 'Сначала нужно создать подставные компании.' };
                break;
            case 'tax_4_bribe':
                if (state.money < 50000) return { blocked: true, reason: 'Требуется $50,000 для взятки.' };
                break;
        }


        return { blocked: false, reason: null };
    };
    

    return (
        <>
            <div className="space-y-6 p-4 rounded-lg bg-gradient-to-br from-slate-50 to-gray-200 dark:from-gray-900/30 dark:to-slate-900/30 border border-slate-300 dark:border-slate-700">
                <h3 className="text-center font-bold text-2xl text-slate-800 dark:text-slate-300">НАЛОГОВОЕ МОШЕННИЧЕСТВО</h3>
                <div className="grid md:grid-cols-3 gap-4">
                    <Card className="bg-background/70">
                        <CardHeader><CardTitle className="text-sm flex items-center justify-center gap-2"><Gauge className="h-5 w-5" />{schemeInfo.uniqueResourceNames.auditRisk}</CardTitle></CardHeader>
                        <CardContent className="text-center"><p className="text-2xl font-bold text-red-500">{scheme.tax_auditRisk?.toFixed(0) || 0}%</p></CardContent>
                    </Card>
                     <Card className="bg-background/70">
                        <CardHeader><CardTitle className="text-sm flex items-center justify-center gap-2"><FileText className="h-5 w-5" />{schemeInfo.uniqueResourceNames.evidence}</CardTitle></CardHeader>
                        <CardContent className="text-center"><p className="text-2xl font-bold text-yellow-600">{scheme.tax_evidence?.toFixed(0) || 0} ед.</p></CardContent>
                    </Card>
                    <Card className="bg-background/70">
                        <CardHeader><CardTitle className="text-sm flex items-center justify-center gap-2"><PiggyBank className="h-5 w-5" />{schemeInfo.uniqueResourceNames.laundered}</CardTitle></CardHeader>
                        <CardContent className="text-center"><p className="text-2xl font-bold text-green-600">${scheme.tax_launderedAmount?.toLocaleString() || 0}</p></CardContent>
                    </Card>
                </div>

                <Separator />
                
                <div className="space-y-2">
                     {schemeInfo.nodes.map(node => {
                        const { blocked, reason } = isNodeBlocked(node.id);
                        const isDisabled = blocked || isProcessing || state.actionsLeft < node.apCost;
                        const isCompleted = scheme.completedNodes.includes(node.id) && node.id !== 'tax_4_bribe';
                        
                        const icons = {
                            tax_1_shell: <Briefcase />, tax_2_transfer: <Network />, tax_3_forge: <FileText />,
                            tax_4_bribe: <Landmark />, tax_finale: <Crown />
                        };

                        return (
                            <Card key={node.id} className={cn("transition-all", isCompleted && "bg-muted/50 opacity-60")}>
                                <CardContent className="pt-6">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h4 className="font-bold flex items-center gap-2">{icons[node.id as keyof typeof icons]} {node.name} ({node.apCost} ОД)</h4>
                                            <p className="text-xs text-muted-foreground">{node.description}</p>
                                            {blocked && reason && <p className="text-xs text-destructive mt-1">{reason}</p>}
                                        </div>
                                        {isCompleted ? (
                                             <Button variant="ghost" size="sm" disabled>Выполнено</Button>
                                        ) : (
                                            <Button size="sm" onClick={() => handleNodeClick(node.id)} disabled={isDisabled}>Выполнить</Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                     })}
                </div>
                <CancelSchemeButton />
            </div>
            
            <Dialog open={showLaunderingGame} onOpenChange={setShowLaunderingGame}>
                <DialogContent className="max-w-none w-auto h-auto bg-transparent border-none p-0 overflow-hidden">
                    <DialogTitle className="sr-only">Мини-игра "Архитектор Сети Отмывания"</DialogTitle>
                   <LaunderingNetworkArchitect onGameEnd={handleGameEnd} playerState={playerStateForMinigame} />
                </DialogContent>
            </Dialog>
        </>
    );
};


//-////////////////////////////////////////////////////////////////
// MAIN COMPONENT
//-////////////////////////////////////////////////////////////////

export default function SchemesPanel() {
    const { state } = useGame();
    const colleague = state.companions.find(c => c.id === 'colleague');
    const metColleague = colleague?.isRecruited ?? false;

    const renderActiveScheme = () => {
        if (!state.activeScheme) return null;
        switch (state.activeScheme.schemeId) {
            case 'ponzi':
                return <PonziSchemeDashboard />;
            case 'insider_trading':
                return <InsiderTradingDashboard />;
            case 'tax_fraud':
                return <TaxFraudDashboard />;
            default:
                return <p className="text-center text-muted-foreground">Неизвестная афера...</p>;
        }
    }

    return (
        <div className="w-full max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6 flex items-center justify-center gap-3">
                <ChevronsRight /> АФЕРЫ И ТЕНЕВОЙ БИЗНЕС <ChevronsRight className="transform scale-x-[-1]" />
            </h2>

            <Tabs defaultValue="schemes" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="schemes">Аферы</TabsTrigger>
                    <TabsTrigger value="dark_business" disabled={!metColleague}>Теневой бизнес</TabsTrigger>
                </TabsList>
                <TabsContent value="schemes" className="mt-6">
                    {state.activeScheme?.isActive ? (
                        renderActiveScheme()
                    ) : (
                        <SchemeSelection />
                    )}
                </TabsContent>
                <TabsContent value="dark_business" className="mt-6">
                   {metColleague ? <DarkBusinessPanel /> : <p className="text-center text-sm text-muted-foreground pt-4">Эта вкладка станет доступна после знакомства с нужными людьми.</p>}
                </TabsContent>
            </Tabs>
        </div>
    );
}
