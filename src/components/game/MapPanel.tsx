"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGame } from "@/contexts/GameContext";

export default function MapPanel({ onBack }: { onBack: () => void }) {

    return (
        <div className="w-full max-w-2xl mx-auto p-4 md:p-6">
            <h2 className="text-2xl font-bold text-center mb-6">🏙️ КАРТА ГОРОДА</h2>
            
            <div className="mt-8 text-center">
                <Button variant="outline" onClick={onBack}>&lt; Назад</Button>
            </div>
        </div>
    );
}
