"use client";
import { useState, useEffect } from "react";
import { useGame } from "@/contexts/GameContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PlayerOrigin } from "@/lib/types";
import { goals } from "@/lib/game-data";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "../ui/switch";
import { useRouter } from "next/navigation";
import { Gamepad2 } from "lucide-react";

const CharacterCreationScreen = ({ onGameStart }: { onGameStart: (origin: PlayerOrigin, name: string) => void }) => {
    const [name, setName] = useState('');
    const [origin, setOrigin] = useState<PlayerOrigin>('worker');
    const router = useRouter();

    const handleStart = () => {
        if (name.trim()) {
            onGameStart(origin, name.trim());
            router.push('/game');
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-md shadow-2xl animate-in fade-in-50 zoom-in-90 duration-500 border-primary">
                <CardHeader>
                    <CardTitle className="text-3xl text-center">Создание Персонажа</CardTitle>
                    <CardDescription className="text-center pt-1">Кем вы были до того, как оказались на улице?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Имя персонажа</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Иван" />
                    </div>
                    <div className="space-y-3">
                        <Label>Прошлое (Начальный Бонус)</Label>
                        <RadioGroup value={origin} onValueChange={(val) => setOrigin(val as PlayerOrigin)} className="gap-4">
                             <Label htmlFor="worker" className="font-normal flex items-center p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/20 has-[:checked]:border-primary">
                                <RadioGroupItem value="worker" id="worker" className="mr-4"/>
                                <div className="flex flex-col">
                                    <span>Бывший Рабочий</span>
                                    <span className="text-xs text-muted-foreground">Бонус: +1 к Ловкости (Ур. 2).</span>
                                </div>
                            </Label>
                            <Label htmlFor="office-worker" className="font-normal flex items-center p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/20 has-[:checked]:border-primary">
                                <RadioGroupItem value="office-worker" id="office-worker" className="mr-4"/>
                                <div className="flex flex-col">
                                    <span>Бывший Офисный Сотрудник</span>
                                    <span className="text-xs text-muted-foreground">Бонус: +1 к Харизме (Ур. 2), Гигиена 50/100.</span>
                                </div>
                            </Label>
                             <Label htmlFor="soldier" className="font-normal flex items-center p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/20 has-[:checked]:border-primary">
                                <RadioGroupItem value="soldier" id="soldier" className="mr-4"/>
                                <div className="flex flex-col">
                                    <span>Бывший Солдат</span>
                                    <span className="text-xs text-muted-foreground">Бонус: Здоровье 110/100, Психика -10.</span>
                                </div>
                            </Label>
                        </RadioGroup>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" size="lg" onClick={handleStart} disabled={!name.trim()}>Начать новую жизнь</Button>
                </CardFooter>
            </Card>
        </div>
    );
}

const GoalsScreen = ({ onBack }: { onBack: () => void }) => (
    <div className="w-full max-w-2xl mx-auto p-4 md:p-6">
        <h2 className="text-3xl font-bold text-center mb-6">🏆 Цели и Достижения</h2>
        <div className="space-y-4">
            {goals.map(goal => (
                <div key={goal.id} className="p-4 border rounded-md bg-card">
                    <h3 className="font-bold text-lg">{goal.title}</h3>
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                </div>
            ))}
        </div>
        <div className="mt-8 text-center">
            <Button variant="outline" onClick={onBack}>&lt; Назад в меню</Button>
        </div>
    </div>
);

const AboutScreen = ({ onBack }: { onBack: () => void }) => (
    <div className="w-full max-w-2xl mx-auto p-4 md:p-6 text-center">
        <h2 className="text-3xl font-bold text-center mb-6">❓ Об Игре</h2>
        <div className="bg-card p-6 rounded-lg border">
            <p className="text-muted-foreground">"Street to Success" - это текстовый симулятор выживания, где каждое ваше решение имеет значение.</p>
            <p className="mt-4">От простого бродяги до финансового магната — ваш путь зависит только от вас. Удачи на улицах города!</p>
            <p className="mt-8 text-xs text-muted-foreground">Разработано с помощью Firebase Studio</p>
        </div>
        <div className="mt-8 text-center">
            <Button variant="outline" onClick={onBack}>&lt; Назад в меню</Button>
        </div>
    </div>
)

const SettingsScreen = ({ onBack }: { onBack: () => void }) => {
    const { saveGame, nukeSave } = useGame();
    const { toast } = useToast();
    const [theme, setTheme] = useState('dark');
    const [autoSave, setAutoSave] = useState(true);

    useEffect(() => {
        const savedTheme = localStorage.getItem('gameTheme') || 'dark';
        setTheme(savedTheme);
        document.documentElement.className = savedTheme;
        
        const savedAutoSave = localStorage.getItem('gameAutoSave') !== 'false';
        setAutoSave(savedAutoSave);

    }, []);

    const handleThemeChange = (newTheme: string) => {
        setTheme(newTheme);
        localStorage.setItem('gameTheme', newTheme);
        document.documentElement.className = newTheme;
    };
    
    const handleAutoSaveChange = (checked: boolean) => {
        setAutoSave(checked);
        localStorage.setItem('gameAutoSave', String(checked));
        toast({ title: checked ? "Автосохранение включено" : "Автосохранение отключено" });
    }


    const handleSave = () => {
        saveGame();
    }

    const handleReset = () => {
        nukeSave();
        toast({ title: "Данные сброшены", description: "Все сохранения были удалены. Игра начнется сначала." });
        onBack();
    }

    return (
        <div className="w-full max-w-2xl mx-auto p-4 md:p-6 space-y-8">
            <h2 className="text-3xl font-bold text-center">⚙️ Настройки</h2>
            
            <Card>
                <CardHeader>
                    <CardTitle>Интерфейс</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <Label>Цветовая Схема</Label>
                        <RadioGroup value={theme} onValueChange={handleThemeChange} className="flex gap-4">
                            <Label htmlFor="dark" className="font-normal flex items-center p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/20 has-[:checked]:border-primary flex-1 justify-center">
                                <RadioGroupItem value="dark" id="dark" className="sr-only"/>
                                <span>Темная</span>
                            </Label>
                             <Label htmlFor="light" className="font-normal flex items-center p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/20 has-[:checked]:border-primary flex-1 justify-center">
                                <RadioGroupItem value="light" id="light" className="sr-only"/>
                                <span>Светлая</span>
                            </Label>
                             <Label htmlFor="sepia" className="font-normal flex items-center p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/20 has-[:checked]:border-primary flex-1 justify-center">
                                <RadioGroupItem value="sepia" id="sepia" className="sr-only"/>
                                <span>Сепия</span>
                            </Label>
                        </RadioGroup>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Игра и Сохранения</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-md">
                        <div>
                            <h3 className="font-medium">Ручное Сохранение</h3>
                            <p className="text-sm text-muted-foreground">Сохранить текущий прогресс.</p>
                        </div>
                        <Button onClick={handleSave}>Сохранить</Button>
                    </div>
                     <div className="flex items-center justify-between p-4 border rounded-md">
                        <div>
                            <h3 className="font-medium">Автоматическое Сохранение</h3>
                            <p className="text-sm text-muted-foreground">Автоматически сохранять игру в начале каждого дня.</p>
                        </div>
                        <Switch checked={autoSave} onCheckedChange={handleAutoSaveChange} />
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-md border-destructive/50 bg-destructive/10">
                        <div>
                            <h3 className="font-medium text-destructive">Сброс Игры</h3>
                            <p className="text-sm text-destructive/80">Удалить все данные и начать сначала.</p>
                        </div>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive">Сбросить всё</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Вы уверены?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Это действие невозможно отменить. Все ваши сохранения и прогресс будут навсегда удалены.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Отмена</AlertDialogCancel>
                                <AlertDialogAction onClick={handleReset}>Да, сбросить</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardContent>
            </Card>
            
            <div className="text-center">
                <Button variant="outline" onClick={onBack}>&lt; Назад в Главное Меню</Button>
            </div>
        </div>
    );
};


export default function MainMenu() {
    const { showGame, hasSave, continueGame, lastSaveInfo, resetGame } = useGame();
    const [screen, setScreen] = useState<'main' | 'new_game' | 'goals' | 'settings' | 'about'>('main');
    const router = useRouter();

     useEffect(() => {
        const savedTheme = localStorage.getItem('gameTheme') || 'dark';
        document.documentElement.className = savedTheme;
    }, []);

    useEffect(() => {
        if (showGame) {
            router.replace('/game');
        }
    }, [showGame, router]);

    if (showGame) {
        return null;
    }
    
    const handleContinue = () => {
        continueGame();
        router.push('/game');
    }
    
    const MainScreen = () => (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
            <div className="mb-8">
                 <h1 className="text-6xl font-black text-primary font-headline tracking-tighter">Street to Success</h1>
                 <p className="text-muted-foreground mt-2">Текстовый симулятор выживания</p>
            </div>
            <div className="flex flex-col items-center space-y-4 w-full max-w-xs">
                <Button className="w-full" size="lg" onClick={() => setScreen('new_game')}>
                    <Gamepad2 className="mr-2 h-5 w-5"/>
                    Новая Игра
                </Button>
                <Button className="w-full" size="lg" onClick={handleContinue} disabled={!hasSave} variant="secondary">Продолжить</Button>
                <div className="w-full pt-4 space-y-2">
                    <Button className="w-full" variant="ghost" onClick={() => setScreen('goals')}>🏆 Цели</Button>
                    <Button className="w-full" variant="ghost" onClick={() => setScreen('settings')}>⚙️ Настройки</Button>
                    <Button className="w-full" variant="ghost" onClick={() => setScreen('about')}>❓ Об Игре</Button>
                </div>
            </div>
            <div className="absolute bottom-4 text-center text-sm text-muted-foreground">
                {hasSave && lastSaveInfo && (
                    <p>Последнее сохранение: День {lastSaveInfo.day} / Деньги: ${lastSaveInfo.money.toFixed(0)}</p>
                )}
                <p>Версия 2.1.0</p>
            </div>
        </div>
    );

    switch(screen) {
        case 'new_game':
            return <CharacterCreationScreen onGameStart={resetGame} />;
        case 'goals':
            return <GoalsScreen onBack={() => setScreen('main')} />;
        case 'about':
            return <AboutScreen onBack={() => setScreen('main')} />;
        case 'settings':
            return <SettingsScreen onBack={() => setScreen('main')} />;
        case 'main':
        default:
            return <MainScreen />;
    }
}
