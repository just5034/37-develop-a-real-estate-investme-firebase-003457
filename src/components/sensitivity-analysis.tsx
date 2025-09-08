"use client";

import React from 'react';
import type { Assumptions } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { formatPercent } from '@/lib/financial';

interface SensitivityAnalysisProps {
  data: Assumptions;
  onChange: (data: Assumptions) => void;
}

export default function SensitivityAnalysis({ data, onChange }: SensitivityAnalysisProps) {
  const handleChange = (field: keyof Assumptions, value: number) => {
    onChange({ ...data, [field]: value });
  };

  const SliderInput = ({ label, field, min, max, step }: { label: string; field: keyof Assumptions, min: number, max: number, step: number }) => (
    <div className="grid gap-3">
      <div className="flex justify-between">
        <Label htmlFor={field}>{label}</Label>
        <span className="text-sm font-medium">{field === 'holdingPeriod' ? `${data[field]} yrs` : formatPercent(data[field])}</span>
      </div>
      <Slider
        id={field}
        min={min}
        max={max}
        step={step}
        value={[data[field]]}
        onValueChange={([value]) => handleChange(field, value)}
      />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sensitivity Analysis</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <SliderInput label="Vacancy Rate" field="vacancyRate" min={0} max={25} step={0.5} />
        <SliderInput label="Rent Growth" field="rentGrowth" min={-5} max={10} step={0.25} />
        <SliderInput label="Expense Growth" field="expenseGrowth" min={-5} max={10} step={0.25} />
        <SliderInput label="Property Appreciation" field="propertyAppreciation" min={-5} max={15} step={0.25} />
        <SliderInput label="Holding Period (Years)" field="holdingPeriod" min={1} max={30} step={1} />
      </CardContent>
    </Card>
  );
}
