
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGame } from "@/contexts/GameContext";
import LegalBusinessPanel from "@/components/game/LegalBusinessPanel";
import { useRouter } from "next/navigation";
import CompetitorsPanel from "@/components/game/CompetitorsPanel";
import BusinessSummaryPanel from "@/components/game/BusinessSummaryPanel";
import StockExchangePanel from "@/components/game/StockExchangePanel";
import ReportsPanel from "@/components/game/ReportsPanel";
import { cn } from "@/lib/utils";

export default function BusinessPage() {
    const { state } = useGame();
    const router = useRouter();

    if (!state.company) {
        return (
             <div className="w-full max-w-6xl mx-auto p-4 md:p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold">Управление Бизнесом</h2>
                     <Button variant="outline" onClick={() => router.push('/game')}>&lt; Назад в игру</Button>
                </div>
                 <LegalBusinessPanel />
            </div>
        );
    }

    return (
        <div className="w-full max-w-6xl mx-auto p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Управление Бизнесом: {state.company.name}</h2>
                <Button variant="outline" onClick={() => router.push('/game')}>&lt; Назад в игру</Button>
            </div>
            
            <Tabs defaultValue="summary">
                <TabsList className="flex flex-wrap h-auto justify-center bg-transparent p-0">
                    <TabsTrigger value="summary">Сводка / Финансы</TabsTrigger>
                    <TabsTrigger value="improvements">Бизнес / Улучшения</TabsTrigger>
                    <TabsTrigger value="market">Рынок / Конкуренты</TabsTrigger>
                    <TabsTrigger value="exchange">Биржа / Акции</TabsTrigger>
                    <TabsTrigger value="reports">Отчетность / Логи</TabsTrigger>
                </TabsList>
                <TabsContent value="summary">
                    <Card>
                        <CardContent className="pt-6">
                            <BusinessSummaryPanel />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="improvements">
                    <Card>
                        <CardContent className="pt-6">
                             <LegalBusinessPanel />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="market">
                     <Card>
                        <CardContent className="pt-6">
                            <CompetitorsPanel />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="exchange">
                    <Card>
                        <CardContent className="pt-6">
                            <StockExchangePanel />
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="reports">
                    <Card>
                        <CardContent className="pt-6">
                            <ReportsPanel />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
