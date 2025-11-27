
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGame } from "@/contexts/GameContext";
import { Company } from "@/lib/types";
import { Building, DollarSign, Users, TrendingUp, Star, BarChart } from "lucide-react";

const CompetitorCard = ({ company }: { company: Company }) => {
    const avgQuality = (
        company.metrics.personnel +
        company.metrics.service +
        company.metrics.interior +
        company.metrics.assortment
    ) / 4;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Building /> {company.name}</CardTitle>
                <CardDescription>Сектор: {company.sectorId}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-500"/>
                    <div>
                        <p className="text-muted-foreground">Капитал</p>
                        <p className="font-bold">${company.capital.toLocaleString('en-US')}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500"/>
                     <div>
                        <p className="text-muted-foreground">Качество</p>
                        <p className="font-bold">{avgQuality.toFixed(0)}/100</p>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500"/>
                     <div>
                        <p className="text-muted-foreground">Посещаемость</p>
                        <p className="font-bold">{company.customerFlow || 0}/день</p>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <BarChart className="h-4 w-4 text-purple-500"/>
                     <div>
                        <p className="text-muted-foreground">Рейтинг</p>
                        <p className="font-bold">{company.attractivenessRating?.toFixed(2) || 'N/A'}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};


export default function CompetitorsPanel() {
    const { state } = useGame();
    const { competitors } = state;

    return (
        <div className="space-y-4">
            <h3 className="text-center font-bold">КОНКУРЕНТЫ В ВАШЕМ СЕКТОРЕ</h3>
            {competitors.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                    {competitors.map(comp => (
                        <CompetitorCard key={comp.id} company={comp} />
                    ))}
                </div>
            ) : (
                <p className="text-center text-muted-foreground">В вашем секторе пока нет других игроков.</p>
            )}
        </div>
    );
}
