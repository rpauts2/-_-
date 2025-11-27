"use client"

import { useGame } from "@/contexts/GameContext";
import { CloudDrizzle, CloudSun, Snowflake, DollarSign, Settings, Bell, Briefcase, User, Star, Home } from "lucide-react";
import { Button } from "../ui/button";
import { useRouter, usePathname } from "next/navigation";

export default function GameTopbar() {
    const { state } = useGame();
    const router = useRouter();
    const pathname = usePathname();

    const WeatherIcon = () => {
        switch(state.weather) {
            case 'Дождь': return <CloudDrizzle className="h-5 w-5 text-blue-400" />;
            case 'Мороз': return <Snowflake className="h-5 w-5 text-cyan-400" />;
            case 'Солнечно':
            default:
                return <CloudSun className="h-5 w-5 text-yellow-400" />;
        }
    }

    const totalDebt = state.loanSharkDebt + state.bankLoanDebt;
    
    let housingStatus = 'Улица';
    if(state.hasApartment) housingStatus = 'Квартира';
    else if(state.hasRentedApartment) housingStatus = 'Комната';
    else if(state.hostelDays > 0) housingStatus = 'Хостел';


    return (
        <header className="flex items-center justify-between p-2 md:p-4 bg-card border-b">
             <div className="flex items-center gap-4 md:gap-6 text-sm">
                <div className="hidden md:flex items-center gap-2">
                    <span className="font-bold text-lg">ДЕНЬ {state.day}</span>
                </div>
                 <div className="flex items-center gap-2">
                    <WeatherIcon />
                    <span className="hidden md:inline">{state.weather}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    <span className="hidden md:inline">{housingStatus}</span>
                </div>
             </div>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 font-semibold text-lg bg-green-900/50 text-green-300 px-3 py-1 rounded-full border border-green-700/50">
                    <DollarSign className="h-5 w-5" />
                    <span>{state.money.toFixed(0)}</span>
                </div>
                 {totalDebt > 0 && (
                    <Button
                        variant="destructive"
                        size="sm"
                        className="h-auto px-3 py-1"
                        onClick={() => router.push('/game/inventory')}
                    >
                        ДОЛГ: ${totalDebt.toFixed(0)}
                    </Button>
                )}

                 <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
                    <Settings className="h-5 w-5"/>
                </Button>
            </div>
        </header>
    )
}
