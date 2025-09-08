"use client";

import React from 'react';
import type { IncomeData, ExpenseData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Separator } from './ui/separator';

interface IncomeExpenseFormProps {
  incomeData: IncomeData;
  expenseData: ExpenseData;
  onIncomeChange: (data: IncomeData) => void;
  onExpenseChange: (data: ExpenseData) => void;
}

const DebouncedInput = ({ value, onChange, ...props }: React.ComponentProps<typeof Input> & { value: string | number, onChange: (value: any) => void }) => {
  const [internalValue, setInternalValue] = React.useState(value);

  React.useEffect(() => {
    setInternalValue(value);
  }, [value]);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (internalValue !== value) {
        onChange(internalValue);
      }
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [internalValue, onChange, value]);

  return <Input value={internalValue} onChange={(e) => setInternalValue(e.target.value)} {...props} />;
};


export default function IncomeExpenseForm({ incomeData, expenseData, onIncomeChange, onExpenseChange }: IncomeExpenseFormProps) {
  const handleIncomeChange = (field: keyof IncomeData, value: string | number) => {
    onIncomeChange({ ...incomeData, [field]: Number(value) || 0 });
  };
  const handleExpenseChange = (field: keyof ExpenseData, value: string | number) => {
    onExpenseChange({ ...expenseData, [field]: Number(value) || 0 });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income & Expenses</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-4">
            <h3 className="text-lg font-medium font-headline">Income (Monthly)</h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="monthlyRent">Gross Monthly Rent</Label>
                    <DebouncedInput id="monthlyRent" type="number" value={incomeData.monthlyRent} onChange={val => handleIncomeChange('monthlyRent', val)} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="otherMonthlyIncome">Other Monthly Income</Label>
                    <DebouncedInput id="otherMonthlyIncome" type="number" value={incomeData.otherMonthlyIncome} onChange={val => handleIncomeChange('otherMonthlyIncome', val)} />
                </div>
            </div>
        </div>

        <Separator />

        <div className="grid gap-4">
            <h3 className="text-lg font-medium font-headline">Expenses (Annual)</h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="propertyTaxes">Property Taxes</Label>
                    <DebouncedInput id="propertyTaxes" type="number" value={expenseData.propertyTaxes} onChange={val => handleExpenseChange('propertyTaxes', val)} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="insurance">Insurance</Label>
                    <DebouncedInput id="insurance" type="number" value={expenseData.insurance} onChange={val => handleExpenseChange('insurance', val)} />
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="maintenance">Maintenance</Label>
                <DebouncedInput id="maintenance" type="number" value={expenseData.maintenance} onChange={val => handleExpenseChange('maintenance', val)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="managementFee">Management Fee (%)</Label>
                    <DebouncedInput id="managementFee" type="number" value={expenseData.managementFee} onChange={val => handleExpenseChange('managementFee', val)} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="otherExpenses">Other Expenses</Label>
                    <DebouncedInput id="otherExpenses" type="number" value={expenseData.otherExpenses} onChange={val => handleExpenseChange('otherExpenses', val)} />
                </div>
            </div>
        </div>

      </CardContent>
    </Card>
  );
}
