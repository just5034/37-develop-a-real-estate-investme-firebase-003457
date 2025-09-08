"use client";

import React, { useState, useMemo } from 'react';
import type { AnalysisData, AnalysisResults } from '@/lib/types';
import { runAnalysis } from '@/lib/financial';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PropertyForm from './property-form';
import FinancingForm from './financing-form';
import IncomeExpenseForm from './income-expense-form';
import ResultsDashboard from './results-dashboard';
import SensitivityAnalysis from './sensitivity-analysis';
import FinancialCharts from './financial-charts';
import AiAssistant from './ai-assistant';

const defaultState: AnalysisData = {
  property: {
    address: "123 Main St, Anytown, USA",
    purchasePrice: 500000,
    squareFootage: 2000,
    propertyType: "Single-Family",
    yearBuilt: 2005,
  },
  financing: [
    {
      id: "loan1",
      loanName: "30-Year Fixed",
      loanAmount: 400000,
      interestRate: 6.5,
      loanTerm: 30,
      downPayment: 100000,
      closingCosts: 15000,
    },
  ],
  income: {
    monthlyRent: 3500,
    otherMonthlyIncome: 100,
  },
  expenses: {
    propertyTaxes: 6000,
    insurance: 1500,
    maintenance: 5000,
    managementFee: 8,
    otherExpenses: 1200,
  },
  assumptions: {
    rentGrowth: 3,
    expenseGrowth: 2,
    propertyAppreciation: 4,
    vacancyRate: 5,
    holdingPeriod: 10,
  },
};

export default function DealAnalyzer() {
  const [analysisData, setAnalysisData] = useState<AnalysisData>(defaultState);

  const analysisResults: AnalysisResults = useMemo(() => {
    return runAnalysis(analysisData);
  }, [analysisData]);

  const handleDataChange = <T extends keyof AnalysisData>(section: T, data: AnalysisData[T]) => {
    setAnalysisData(prev => ({ ...prev, [section]: data }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 p-4 md:p-6">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <Tabs defaultValue="property">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="property">Property</TabsTrigger>
            <TabsTrigger value="financing">Financing</TabsTrigger>
            <TabsTrigger value="income-expenses">Income/Expenses</TabsTrigger>
          </TabsList>
          <TabsContent value="property">
            <PropertyForm data={analysisData.property} onChange={data => handleDataChange('property', data)} />
          </TabsContent>
          <TabsContent value="financing">
            <FinancingForm data={analysisData.financing} purchasePrice={analysisData.property.purchasePrice} onChange={data => handleDataChange('financing', data)} />
          </TabsContent>
          <TabsContent value="income-expenses">
            <IncomeExpenseForm incomeData={analysisData.income} expenseData={analysisData.expenses} onIncomeChange={data => handleDataChange('income', data)} onExpenseChange={data => handleDataChange('expenses', data)} />
          </TabsContent>
        </Tabs>
        <SensitivityAnalysis data={analysisData.assumptions} onChange={data => handleDataChange('assumptions', data)} />
        <AiAssistant analysisData={analysisData} />
      </div>

      <div className="lg:col-span-3 flex flex-col gap-6">
        <ResultsDashboard results={analysisResults} />
        <Card>
          <CardContent className="pt-6">
            <FinancialCharts results={analysisResults} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
