"use client";

import React from 'react';
import { Bar, BarChart, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Cell } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency, formatPercent } from '@/lib/financial';
import type { AnalysisResults } from '@/lib/types';

interface FinancialChartsProps {
  results: AnalysisResults;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col space-y-1">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {label ? `Year ${label}` : Object.keys(payload[0].payload)[0]}
            </span>
            <span className="font-bold text-muted-foreground">
              {payload[0].name}
            </span>
          </div>
          <span className="font-bold">{formatCurrency(payload[0].value)}</span>
        </div>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col space-y-1">
            <span className="font-bold text-muted-foreground">
              {payload[0].name}
            </span>
          </div>
          <span className="font-bold">{formatCurrency(payload[0].value)}</span>
        </div>
      </div>
    );
  }
  return null;
};


export default function FinancialCharts({ results }: FinancialChartsProps) {
  const { financingResults, noi } = results;
  const primaryScenario = financingResults[0];

  if (!primaryScenario) {
    return (
        <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Add a financing scenario to see charts.</p>
        </div>
    )
  }

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

  const incomeVsExpensesData = [
    { name: 'NOI', value: noi },
    { name: 'Debt Service', value: primaryScenario.projections[0].debtService },
  ];

  return (
    <Tabs defaultValue="projections">
      <TabsList>
        <TabsTrigger value="projections">10-Year Projections</TabsTrigger>
        <TabsTrigger value="amortization">Loan Amortization</TabsTrigger>
        <TabsTrigger value="breakdown">Cash Flow Breakdown</TabsTrigger>
      </TabsList>
      <TabsContent value="projections" className="pt-4">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={primaryScenario.projections}>
              <XAxis dataKey="year" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `Yr ${value}`} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Legend />
              <Bar dataKey="noi" name="NOI" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cashFlow" name="Cash Flow" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </TabsContent>
      <TabsContent value="amortization" className="pt-4">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={primaryScenario.amortization}>
              <XAxis dataKey="year" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `Yr ${value}`} />
              <YAxis yAxisId="left" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value)} />
              <YAxis yAxisId="right" orientation="right" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--muted))' }} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="principal" name="Principal Paid" stroke="hsl(var(--chart-1))" dot={false} strokeWidth={2} />
              <Line yAxisId="left" type="monotone" dataKey="interest" name="Interest Paid" stroke="hsl(var(--chart-2))" dot={false} strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="remainingBalance" name="Remaining Balance" stroke="hsl(var(--chart-3))" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </TabsContent>
       <TabsContent value="breakdown" className="pt-4">
        <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={incomeVsExpensesData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                        {incomeVsExpensesData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    </TabsContent>
    </Tabs>
  );
}
