"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGame } from '@/contexts/GameContext';
import { FactionId } from '@/lib/types';
import { Separator } from '../ui/separator';

export default function AdminPanel() {
  const { admin_addMoney, admin_setStat, admin_setSkillLevel, admin_setReputation, admin_triggerLoanSharkEvent, admin_triggerITDebtEvent } = useGame();
  const [moneyAmount, setMoneyAmount] = useState('1000');
  const [statValue, setStatValue] = useState('100');
  const [skillLevel, setSkillLevel] = useState('10');
  const [reputationValue, setReputationValue] = useState('0');

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-center text-destructive">🛠️ АДМИН-ПАНЕЛЬ (ВРЕМЕННО)</h2>

      <Card>
        <CardHeader><CardTitle>Деньги</CardTitle></CardHeader>
        <CardContent className="flex gap-4">
          <Input type="number" value={moneyAmount} onChange={e => setMoneyAmount(e.target.value)} />
          <Button onClick={() => admin_addMoney(parseInt(moneyAmount, 10))}>Добавить денег</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Характеристики</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className='flex-grow'>
                <Label htmlFor='stat-value'>Значение (0-100)</Label>
                <Input id="stat-value" type="number" value={statValue} onChange={e => setStatValue(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
                <Button size="sm" onClick={() => admin_setStat('health', parseInt(statValue, 10))}>Здоровье</Button>
                <Button size="sm" onClick={() => admin_setStat('hunger', parseInt(statValue, 10))}>Сытость</Button>
            </div>
             <div className="flex flex-col gap-2">
                <Button size="sm" onClick={() => admin_setStat('hygiene', parseInt(statValue, 10))}>Гигиена</Button>
                <Button size="sm" onClick={() => admin_setStat('motivation', parseInt(statValue, 10))}>Психика</Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader><CardTitle>Навыки</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className='flex-grow'>
                <Label htmlFor='skill-level'>Уровень (1-100)</Label>
                <Input id="skill-level" type="number" value={skillLevel} onChange={e => setSkillLevel(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
                <Button size="sm" onClick={() => admin_setSkillLevel('dexterity', parseInt(skillLevel, 10))}>Ловкость</Button>
                <Button size="sm" onClick={() => admin_setSkillLevel('charisma', parseInt(skillLevel, 10))}>Харизма</Button>
                <Button size="sm" onClick={() => admin_setSkillLevel('intelligence', parseInt(skillLevel, 10))}>Интеллект</Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader><CardTitle>Репутация</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className='flex-grow'>
                <Label htmlFor='rep-value'>Значение</Label>
                <Input id="rep-value" type="number" value={reputationValue} onChange={e => setReputationValue(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
                <Button size="sm" onClick={() => admin_setReputation('police', parseInt(reputationValue, 10))}>Полиция</Button>
                <Button size="sm" onClick={() => admin_setReputation('bandits', parseInt(reputationValue, 10))}>Бандиты</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>События</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={admin_triggerLoanSharkEvent}>Вызвать Ростовщика</Button>
            <Button variant="outline" onClick={admin_triggerITDebtEvent}>Вызвать IT-долг</Button>
        </CardContent>
      </Card>

    </div>
  );
}
