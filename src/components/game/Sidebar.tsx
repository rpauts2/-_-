
"use client"

import { Button } from "@/components/ui/button"
import { useGame } from "@/contexts/GameContext"
import { Banknote, Briefcase, Building, ChevronsRight, Crown, DollarSign, Gem, Handshake, HardHat, HeartPulse, Home, Newspaper, Settings, ShoppingCart, Skull, Sparkles, Swords, University, Utensils, Warehouse, X, ChevronsLeft, PanelLeft, Beer, Brain, User, Pickaxe, BrainCircuit, Cpu, Wrench } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Progress } from "../ui/progress"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet"


const StatBar = ({ label, value, icon, max = 100, colorClass }: { label: string, value: number, icon: React.ReactNode, max?: number, colorClass: string }) => {
    const isLow = value < 30;
    return (
        <div className="px-3">
            <div className="flex items-center justify-between text-xs mb-1 text-foreground/70">
                <div className="flex items-center gap-2">
                    {icon}
                    <span className="font-medium">{label}</span>
                </div>
                <span className={`font-semibold ${isLow ? 'text-accent' : ''}`}>{Math.floor(value)}/{max}</span>
            </div>
            <Progress value={(value/max) * 100} indicatorClassName={cn(colorClass, "transition-all duration-500")} className="h-2 bg-foreground/20"/>
        </div>
    )
};


const NavLink = ({ href, icon, children, closeSheet }: { href: string, icon: React.ReactNode, children: React.ReactNode, closeSheet?: () => void }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Link href={href} passHref>
            <Button
                variant={isActive ? "secondary" : "ghost"}
                className="w-full justify-start gap-3"
                onClick={closeSheet}
            >
                {icon}
                <span className="truncate">{children}</span>
            </Button>
        </Link>
    )
}

const SidebarContent = ({ closeSheet }: { closeSheet?: () => void}) => {
    const { state, nextDay, isProcessing } = useGame();
    const colleague = state.companions.find(c => c.id === 'colleague');
    const metColleague = colleague?.isRecruited ?? false;
    const canDoIT = metColleague;
    const canDoSchemes = metColleague;

    const handleNextDay = () => {
        nextDay();
        if(closeSheet) closeSheet();
    }
    
    const inBusinessMode = !!state.company;
    const canAutoSurvive = state.hasPersonalChef && state.hasGymMembership && state.hasFullInsurance;
    const nextDayButtonText = inBusinessMode && canAutoSurvive ? 'СЛЕДУЮЩИЕ 15 ДНЕЙ' : 'ПЕРЕЙТИ К НОЧИ';
    

    return (
        <div className="flex flex-col h-full bg-card text-foreground">
            <div className="p-4 border-b">
                <h2 className="text-xl font-bold text-center font-headline">Street to Success</h2>
            </div>
            
            <div className="flex-grow overflow-y-auto space-y-4 p-2">
                <div className="space-y-1">
                     <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Главное</h3>
                     <NavLink href="/game" icon={<Pickaxe className="h-4 w-4"/>} closeSheet={closeSheet}>Заработок</NavLink>
                     <NavLink href="/game/shop" icon={<ShoppingCart className="h-4 w-4"/>} closeSheet={closeSheet}>Магазин</NavLink>
                     <NavLink href="/game/leisure" icon={<Beer className="h-4 w-4"/>} closeSheet={closeSheet}>Досуг</NavLink>
                     <NavLink href="/game/social" icon={<Handshake className="h-4 w-4"/>} closeSheet={closeSheet}>Социум</NavLink>
                     {state.hostelDays > 0 && <NavLink href="/game/storage" icon={<Warehouse className="h-4 w-4"/>} closeSheet={closeSheet}>Хранилище</NavLink>}
                </div>

                <div className="space-y-1">
                    <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Бизнес</h3>
                    {state.company && <NavLink href="/game/business" icon={<Building className="h-4 w-4"/>} closeSheet={closeSheet}>Мой Бизнес</NavLink>}
                    {canDoIT && <NavLink href="/game/it" icon={<Cpu className="h-4 w-4" />} closeSheet={closeSheet}>IT и Фриланс</NavLink>}
                    {canDoSchemes && <NavLink href="/game/schemes" icon={<Crown className="h-4 w-4"/>} closeSheet={closeSheet}>Аферы и Тени</NavLink>}
                </div>

                <div className="space-y-1">
                    <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Персонаж</h3>
                    <NavLink href="/game/skills" icon={<Brain className="h-4 w-4"/>} closeSheet={closeSheet}>Навыки</NavLink>
                    <NavLink href="/game/inventory" icon={<User className="h-4 w-4"/>} closeSheet={closeSheet}>Инвентарь</NavLink>
                    <NavLink href="/game/goals" icon={<Gem className="h-4 w-4"/>} closeSheet={closeSheet}>Цели</NavLink>
                    <NavLink href="/game/log" icon={<Newspaper className="h-4 w-4"/>} closeSheet={closeSheet}>Журнал</NavLink>
                    <NavLink href="/game/admin" icon={<Wrench className="h-4 w-4"/>} closeSheet={closeSheet}>Админка</NavLink>
                </div>
            </div>

            <div className="p-4 border-t space-y-4">
                 <StatBar 
                    label="Здоровье" 
                    value={state.health} 
                    icon={<HeartPulse className="h-4 w-4" />}
                    colorClass="bg-red-500"
                />
                 <StatBar 
                    label="Сытость" 
                    value={state.hunger} 
                    icon={<Utensils className="h-4 w-4" />}
                    colorClass="bg-orange-500"
                />
                <StatBar 
                    label="Гигиена" 
                    value={state.hygiene}
                    icon={<Sparkles className="h-4 w-4" />}
                    colorClass="bg-blue-500"
                />
                 <StatBar 
                    label="Психика" 
                    value={state.motivation} 
                    icon={<BrainCircuit className="h-4 w-4" />}
                    colorClass="bg-purple-500"
                />
                 <div className="mt-4">
                    <Button className="w-full bg-primary/80 hover:bg-primary text-primary-foreground" size="lg" onClick={handleNextDay} disabled={isProcessing}>
                        🌙 {nextDayButtonText}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default function GameSidebar() {
    const [isOpen, setIsOpen] = useState(true);
    const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className={cn(
                "hidden md:flex flex-col transition-all duration-300 bg-card border-r",
                isOpen ? "w-64" : "w-16"
            )}>
                 <SidebarContent />
            </aside>
            <div className="hidden md:block">
                 <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="fixed top-4 bg-card border border-l-0 rounded-l-none" style={{ left: isOpen ? '16rem' : '4rem', zIndex: 50 }}>
                    {isOpen ? <ChevronsLeft /> : <ChevronsRight />}
                 </Button>
            </div>


            {/* Mobile Sheet */}
            <div className="md:hidden fixed top-2 left-2 z-50">
                 <Sheet open={isMobileSheetOpen} onOpenChange={setIsMobileSheetOpen}>
                    <SheetTrigger asChild>
                        <Button variant="secondary" size="icon" >
                            <PanelLeft />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-64 border-none bg-card">
                        <SheetHeader>
                            <SheetTitle className="sr-only">Game Menu</SheetTitle>
                        </SheetHeader>
                        <SidebarContent closeSheet={() => setIsMobileSheetOpen(false)}/>
                    </SheetContent>
                </Sheet>
            </div>
        </>
    )
}
