

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGame } from "@/contexts/GameContext";
import { Rocket, FileCode, Smartphone, Calendar, Coins, Bug, Construction } from "lucide-react";
import { Separator } from "../ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import ProjectKickstartMinigame from "./ProjectKickstartMinigame";
import { useToast } from "@/hooks/use-toast";
import { actions } from "@/lib/game-data";
import BugHuntMinigame from "./BugHuntMinigame";

const ProjectDashboard = () => {
    const { state, sellITProject, isProcessing, fixBugs } = useGame();
    const [showTestMinigame, setShowTestMinigame] = useState(false);
    const { itProject } = state;
    
    const colleague = state.companions.find(c => c.id === 'colleague');
    const isPartner = colleague?.isPartner ?? false;

    if (!itProject) {
        return <p>Загрузка...</p>
    }

    if (itProject.isFrozen) {
        return (
            <Card className="border-destructive text-center">
                <CardHeader>
                    <CardTitle className="text-destructive flex items-center justify-center gap-2"><Construction />ПРОЕКТ ЗАМОРОЖЕН</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Вас выселили из офиса за неуплату аренды.</p>
                    <p className="font-semibold mt-2">Чтобы продолжить работу, необходимо снова арендовать или купить офис.</p>
                </CardContent>
            </Card>
        )
    }
    
    const handleMinigameEnd = (score: number) => {
      setShowTestMinigame(false);
      fixBugs(score);
    }


    return (
        <>
            <div className="space-y-6">
                <h3 className="text-center font-bold text-lg">🚀 ВАШ IT-ПРОЕКТ</h3>
                {isPartner && <p className="text-center text-sm text-green-600 font-semibold">Ваш партнер помогает вам в разработке!</p>}
                
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Тип Проекта</CardTitle>
                            <CardDescription>{itProject.type === 'app' ? <Smartphone className="mx-auto h-6 w-6" /> : <FileCode className="mx-auto h-6 w-6" />}</CardDescription>
                        </CardHeader>
                        <CardContent className="font-bold text-xl">
                            {itProject.type === 'app' ? 'Приложение' : 'Веб-сайт'}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Дней в разработке</CardTitle>
                            <CardDescription><Calendar className="mx-auto h-6 w-6" /></CardDescription>
                        </CardHeader>
                        <CardContent className="font-bold text-xl">
                            {itProject.daysInDevelopment}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Инвестировано</CardTitle>
                            <CardDescription><Coins className="mx-auto h-6 w-6" /></CardDescription>
                        </CardHeader>
                        <CardContent className="font-bold text-xl">
                            ${itProject.investedAmount}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Количество Багов</CardTitle>
                            <CardDescription><Bug className="mx-auto h-6 w-6 text-red-500" /></CardDescription>
                        </CardHeader>
                        <CardContent className="font-bold text-xl text-red-500">
                            {itProject.bugs}
                        </CardContent>
                    </Card>
                </div>
                
                <Separator />

                <div className="grid md:grid-cols-2 gap-4">
                     <Button 
                        size="lg" 
                        variant="outline"
                        onClick={() => setShowTestMinigame(true)} 
                        disabled={isProcessing || state.actionsLeft <= 0}
                    >
                        <Bug className="mr-2 h-5 w-5" /> Тестировать Проект
                     </Button>
                     <Button 
                        size="lg" 
                        onClick={sellITProject} 
                        disabled={isProcessing}
                        className="bg-green-600 hover:bg-green-700 text-white"
                    >
                        <Rocket className="mr-2 h-5 w-5" /> Продать Проект
                     </Button>
                </div>
                 <p className="text-xs text-muted-foreground text-center">Стоимость зависит от дней разработки, инвестиций, вашего интеллекта и количества багов.</p>
            </div>
             <Dialog open={showTestMinigame} onOpenChange={setShowTestMinigame}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>🐞 Охота на Баги: Тестирование</DialogTitle>
                    </DialogHeader>
                    <BugHuntMinigame onGameEnd={handleMinigameEnd} />
                </DialogContent>
            </Dialog>
        </>
    )
}

const ProjectSelection = () => {
    const { state, startITProject, spendActionPoint, isProcessing, performAction } = useGame();
    const [showMinigame, setShowMinigame] = useState(false);
    const [projectType, setProjectType] = useState<'app' | 'website' | null>(null);
    const { toast } = useToast();

    const handleStartAttempt = (type: 'app' | 'website') => {
        spendActionPoint();
        setProjectType(type);
        setShowMinigame(true);
    }

    const handleMinigameEnd = (success: boolean) => {
        setShowMinigame(false);
        if (projectType) {
            if (success) {
                startITProject(projectType);
            } else {
                toast({
                    variant: "destructive",
                    title: "Попытка провалена",
                    description: "Не удалось запустить проект. Мотивация иссякла. Вы потеряли очко действия."
                });
            }
        }
        setProjectType(null);
    }
    
    const freelanceAction = actions.find(a => a.id === 'freelance_gig');
    
    return (
        <>
            <div className="space-y-6 p-4">
                <h3 className="text-center font-bold">IT и Фриланс</h3>
                 
                {freelanceAction && (
                    <Card>
                        <CardContent className="pt-6">
                            <button 
                                className="text-left w-full disabled:opacity-50"
                                onClick={() => performAction(freelanceAction)}
                                disabled={!freelanceAction.requirementsMet(state) || isProcessing || state.actionsLeft <= 0}
                            >
                                <h3 className="font-bold text-lg">{freelanceAction.name}</h3>
                                <p className="text-sm text-muted-foreground pl-7">{freelanceAction.description}</p>
                            </button>
                            {!freelanceAction.requirementsMet(state) && <p className="text-xs text-destructive pl-7 mt-1">Требования не выполнены.</p>}
                        </CardContent>
                    </Card>
                )}
                
                <Separator />
                
                <h3 className="text-center font-bold">НАЧАТЬ IT-ПРОЕКТ</h3>
                <p className="text-sm text-center text-muted-foreground">Ваш коллега предлагает вам начать совместную разработку. Это требует начальных знаний, концентрации и собственного офиса.</p>


                <div className="grid md:grid-cols-2 gap-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg"><Smartphone className="inline-block mr-2" /> Мобильное приложение</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="text-xs space-y-2 text-muted-foreground">
                                <li>Потенциально высокий доход</li>
                                <li>Более сложная разработка</li>
                                <li>Требует Интеллект 3+, Диплом и Офис</li>
                            </ul>
                            <Button className="w-full mt-4" disabled={isProcessing || (state.intelligence?.level || 0) < 3 || state.actionsLeft <= 0 || !state.hasDiploma || (!state.hasRentedOffice && !state.hasOffice)} onClick={() => handleStartAttempt('app')}>Начать разработку</Button>
                            {((state.intelligence?.level || 0) < 3 || !state.hasDiploma || (!state.hasRentedOffice && !state.hasOffice)) && <p className="text-xs text-destructive text-center mt-2">Требования не выполнены.</p>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg"><FileCode className="inline-block mr-2" /> Веб-сайт</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="text-xs space-y-2 text-muted-foreground">
                                <li>Стабильный, но умеренный доход</li>
                                <li>Более простая разработка</li>
                                <li>Требует Интеллект 2+, Диплом и Офис</li>
                            </ul>
                            <Button className="w-full mt-4" disabled={isProcessing || (state.intelligence?.level || 0) < 2 || state.actionsLeft <= 0 || !state.hasDiploma || (!state.hasRentedOffice && !state.hasOffice)} onClick={() => handleStartAttempt('website')}>Начать разработку</Button>
                            {((state.intelligence?.level || 0) < 2 || !state.hasDiploma || (!state.hasRentedOffice && !state.hasOffice)) && <p className="text-xs text-destructive text-center mt-2">Требования не выполнены.</p>}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Dialog open={showMinigame} onOpenChange={setShowMinigame}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>🚀 Прорывной Код: Запуск Проекта</DialogTitle>
                    </DialogHeader>
                    <ProjectKickstartMinigame onGameEnd={handleMinigameEnd} />
                </DialogContent>
            </Dialog>
        </>
    )
}


export default function ITProjectPanel() {
    const { state } = useGame();
    const colleague = state.companions.find(c => c.id === 'colleague');
    const metColleague = colleague?.isRecruited ?? false;
    const { itProject } = state;
    
    if (!metColleague) {
        return <p className="text-center text-muted-foreground pt-4">Вы еще не встретили своего коллегу, который мог бы помочь вам с IT.</p>
    }

    if (itProject && itProject.isActive) {
        return <ProjectDashboard />;
    }

    return <ProjectSelection />;
}
