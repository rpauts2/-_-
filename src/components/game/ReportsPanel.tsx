
"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { useGame } from "@/contexts/GameContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

export default function ReportsPanel() {
  const { state } = useGame()
  const { company } = state

  if (!company) {
    return <p className="text-center text-muted-foreground">Нет данных для отображения отчетов.</p>
  }

  const financialData = company.revenueHistory.map((revenue, index) => ({
    name: `Кв. ${index + 1}`,
    Выручка: revenue,
    Прибыль: company.netProfitHistory[index] || 0,
  }))

  const marketShareData = company.marketShareHistory.map((share, index) => ({
    name: `Кв. ${index + 1}`,
    "Доля рынка": parseFloat((share * 100).toFixed(2)),
  }))

  const stockPriceData = company.shares.priceHistory.map((price, index) => ({
    name: `Шаг ${index + 1}`,
    Цена: parseFloat(price.toFixed(2)),
  }))

  return (
    <div className="space-y-8">
      <h3 className="text-center font-bold">АНАЛИТИЧЕСКИЕ ОТЧЕТЫ</h3>
      <Card>
        <CardHeader>
          <CardTitle>Финансовые Показатели</CardTitle>
          <CardDescription>Динамика выручки и чистой прибыли по кварталам.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer>
              <LineChart data={financialData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" stroke="#8884d8" />
                <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="Выручка" stroke="#8884d8" activeDot={{ r: 8 }} />
                <Line yAxisId="right" type="monotone" dataKey="Прибыль" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Доля Рынка</CardTitle>
          <CardDescription>Изменение вашей доли на рынке в процентах.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer>
              <LineChart data={marketShareData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis unit="%" />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line type="monotone" dataKey="Доля рынка" stroke="#ff7300" />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      
      {company.isIPO && (
        <Card>
          <CardHeader>
            <CardTitle>Динамика Цены Акций</CardTitle>
            <CardDescription>История изменения стоимости акций вашей компании.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px] w-full">
              <ResponsiveContainer>
                <LineChart data={stockPriceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} unit="$" />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="Цена" stroke="#387908" />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
