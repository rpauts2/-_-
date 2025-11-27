"use client";

import { useGame } from "@/contexts/GameContext";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Separator } from "../ui/separator";
import { actions } from "@/lib/game-data";
import { GameAction } from "@/lib/types";
import { Briefcase, User, Heart } from "lucide-react";

const FactionRelation = ({ name, value }: { name: string, value: number }) => {
    let statusText: string;
    let textColor: string;

    if (value > 50) {
        statusText = "Дружелюбие";
        textColor = "text-green-500";
    } else if (value > 20) {
        statusText = "Положительное";
        textColor = "text-green-300";
    } else if (value < -50) {
        statusText = "Враждебность";
        textColor = "text-red-500";
    } else if (value < -20) {
        statusText = "Неприязнь";
        textColor = "text-red-300";
    } else {
        statusText = "Нейтралитет";
        textColor = "text-muted-foreground";
    }

    return (
        <div className="flex justify-between items-center text-sm">
            <span className="font-medium">{name}:</span>
            <span className={textColor}>{statusText} ({value})</span>
        </div>
    )
}

const DebtStatus = ({ state }: { state: any }) => {
    const { performAction, isProcessing } = useGame();
    const hasDebts = state.loanSharkDebt > 0 || state.bankLoanDebt > 0;
    
    const repayAction = actions.find(a => a.id === 'loan_shark_repay') as GameAction;
    const canRepayLoanShark = repayAction?.requirementsMet(state);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Финансовые Обязательства</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {!hasDebts ? (
                    <p className="text-sm text-muted-foreground">У вас нет долгов.</p>
                ) : (
                    <>
                        {state.loanSharkDebt > 0 && (
                             <div className="flex justify-between items-center text-sm">
                                <div>
                                    <p className="font-medium text-destructive">Долг ростовщику:</p>
                                    <p className="text-destructive font-bold">${state.loanSharkDebt.toFixed(2)}</p>
                                </div>
                                {canRepayLoanShark && (
                                    <Button 
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => performAction(repayAction)}
                                        disabled={isProcessing || state.actionsLeft <= 0}
                                    >
                                        Погасить
                                    </Button>
                                )}
                            </div>
                        )}
                        {state.bankLoanDebt > 0 && (
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-medium">Кредит в банке:</span>
                                <span>${state.bankLoanDebt.toFixed(2)}</span>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    )
}


export const InventoryPanel = () => {
    const { state } = useGame();
    
    const equippedItems = [];
    if(state.hasPhone) equippedItems.push("Телефон");

    const statusItems = [];
    if(state.hostelDays > 0) statusItems.push(`Оплачен хостел (осталось ${state.hostelDays} д)`);
    if(state.hasRentedApartment) statusItems.push(`Арендована комната (оплата через ${7 - state.day % 7} д)`);
    if(state.hasApartment) statusItems.push(`Собственная квартира`);
    if(state.hasRentedOffice) statusItems.push(`Арендован офис (оплата через ${7 - state.day % 7} д)`);
    if(state.hasOffice) statusItems.push(`Собственный офис`);
    if(state.hasJob) statusItems.push("Есть постоянная работа");
    if (state.interviewCooldownUntil > state.day) {
        statusItems.push(`Восстановление после провала собеседования (осталось ${state.interviewCooldownUntil - state.day} д)`);
    }

    const recruitedCompanions = state.companions ? state.companions.filter(c => c.isRecruited) : [];

    return (
        <div className="w-full max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6">🎒 ИНВЕНТАРЬ И СТАТУС</h2>
            
            <Card>
                <CardHeader>
                    <CardTitle>Экипированные Предметы</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>{equippedItems.length > 0 ? equippedItems.join(', ') : 'У вас нет никаких предметов.'}</p>
                </CardContent>
            </Card>

            <Separator className="my-6" />

            <Card>
                <CardHeader>
                    <CardTitle>Текущие Статусы и Эффекты</CardTitle>
                </CardHeader>
                <CardContent>
                    {statusItems.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-2">
                           {statusItems.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                    ) : (
                        <p className="text-muted-foreground">Нет активных статусов.</p>
                    )}
                </CardContent>
            </Card>
            
            <Separator className="my-6" />

             <Card>
                <CardHeader>
                    <CardTitle>🤝 Компаньоны</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                   {recruitedCompanions.length > 0 ? (
                       recruitedCompanions.map(c => {
                            const isPartner = c.id === 'colleague' && c.isPartner;
                            return (
                               <div key={c.id} className="flex items-center gap-2 text-sm">
                                   {c.id === 'colleague' ? <Briefcase className="h-4 w-4 text-blue-500"/> : <User className="h-4 w-4 text-green-500"/>}
                                   <span className="font-medium">{c.name}</span>
                                   {isPartner ? <span className="text-xs text-blue-500 font-semibold">(Бизнес-партнер)</span> :
                                    c.id === 'colleague' && <span className="text-xs text-muted-foreground flex items-center gap-1">(<Heart className="h-3 w-3 text-red-400"/> {c.loyalty || 0}/100)</span>
                                   }
                               </div>
                           )
                       })
                   ) : (
                       <p className="text-muted-foreground text-sm">Вы пока одиноки в этом городе.</p>
                   )}
                </CardContent>
            </Card>

            <Separator className="my-6" />
            
            <DebtStatus state={state} />

            <Separator className="my-6" />

             <Card>
                <CardHeader>
                    <CardTitle>Отношения с Фракциями</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                   <FactionRelation name="Полиция" value={state.factionRelations.police} />
                   <FactionRelation name="Бандиты" value={state.factionRelations.bandits} />
                </CardContent>
            </Card>
        </div>
    );
}
