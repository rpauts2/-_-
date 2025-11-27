
"use client";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { GameAction, ShopCategory } from "@/lib/types";
import { actions } from "@/lib/game-data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ShopActionDetail = ({ action }: { action: GameAction }) => {
  const { state, performAction, isProcessing } = useGame();
  const requirementsMet = action.requirementsMet(state);
  const isEquipped = action.isEquipped ? action.isEquipped(state) : false;
  
  let isDisabled = !requirementsMet || isProcessing || isEquipped || (action.category !== 'business' && state.actionsLeft <= 0);


  const handleClick = () => {
    performAction(action);
  }

  let requirementText = '';
  if (!requirementsMet && !isEquipped) {
      if (state.money < action.cost) {
          requirementText = 'Недостаточно денег';
      } else if (action.id === 'hire_personal_chef' || action.id === 'buy_gym_membership' || action.id === 'buy_full_insurance') {
           requirementText = "Требуется собственная квартира";
      }
      else {
          requirementText = "Требования не выполнены";
      }
  }

  const costText = action.cost > 0 ? `Купить $${action.cost}` : (action.category === 'needs' ? 'Выполнить' : 'Получить');

  return (
    <TableRow>
      <TableCell className="w-[50%]">
        <p className="font-medium">{action.name}</p>
        <p className="text-xs text-muted-foreground">{action.description}</p>
         {requirementText && <p className="text-xs text-destructive">{requirementText}</p>}
      </TableCell>
      <TableCell className="text-xs w-[30%]">{action.bonus}</TableCell>
      <TableCell className="text-right w-[20%]">
        {isEquipped ? (
          <Badge variant="secondary">Приобретено</Badge>
        ) : (
          <Button size="sm" onClick={handleClick} disabled={isDisabled}>
            {costText}
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
};


const ShopTabContent = ({ subCategory }: { subCategory: ShopCategory }) => {
    const { state } = useGame();
    
    let filteredActions = actions.filter(a => (a.category === 'shop' && a.subCategory === subCategory) || (a.category === 'needs' && subCategory === 'needs'));

    if (subCategory === 'needs' && state.weather !== 'Мороз') {
        filteredActions = filteredActions.filter(a => a.id !== 'warm_up');
    }

    return (
        <Card>
            <CardContent className="pt-0">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50%]">Предмет/Услуга</TableHead>
                        <TableHead className="w-[30%]">Бонус / Стоимость</TableHead>
                        <TableHead className="text-right w-[20%]">Действие</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {filteredActions.map(action => (
                        <ShopActionDetail key={action.id} action={action}/>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

export default function ShopPanel() {
  const shopTabs: { id: ShopCategory, title: string }[] = [
    { id: 'needs', title: "Нужды" },
    { id: 'tools', title: "Инструменты" },
    { id: 'real_estate', title: "Недвижимость" },
    { id: 'black_market', title: "Черный Рынок" },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">🛒 Магазин и Услуги</h2>
      
        <Tabs defaultValue={'needs'} className="w-full">
            <TabsList className={cn("grid w-full h-auto", "grid-cols-2 md:grid-cols-4")}>
                {shopTabs.map(tab => (
                    <TabsTrigger key={tab.id} value={tab.id}>{tab.title}</TabsTrigger>
                ))}
            </TabsList>
            {shopTabs.map(tab => (
                 <TabsContent key={tab.id} value={tab.id} className="mt-4">
                    <ShopTabContent subCategory={tab.id} />
                </TabsContent>
            ))}
        </Tabs>
    </div>
  );
}
