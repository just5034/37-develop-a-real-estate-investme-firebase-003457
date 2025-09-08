"use client";

import React, { useState } from 'react';
import type { FinancingData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

interface FinancingFormProps {
  data: FinancingData[];
  purchasePrice: number;
  onChange: (data: FinancingData[]) => void;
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

export default function FinancingForm({ data, purchasePrice, onChange }: FinancingFormProps) {
  const [activeAccordion, setActiveAccordion] = useState<string | undefined>(data.length > 0 ? data[0].id : undefined);

  const handleLoanChange = (id: string, field: keyof FinancingData, value: string | number) => {
    const isNumeric = ['loanAmount', 'interestRate', 'loanTerm', 'downPayment', 'closingCosts'].includes(field);
    const updatedLoans = data.map(loan => {
      if (loan.id === id) {
        const updatedLoan = { ...loan, [field]: isNumeric ? Number(value) || 0 : value };
        if (field === 'downPayment') {
            updatedLoan.loanAmount = purchasePrice - (Number(value) || 0);
        } else if (field === 'loanAmount') {
            updatedLoan.downPayment = purchasePrice - (Number(value) || 0);
        }
        return updatedLoan;
      }
      return loan;
    });
    onChange(updatedLoans);
  };

  const addLoan = () => {
    const newLoanId = `loan${Date.now()}`;
    const newLoan: FinancingData = {
      id: newLoanId,
      loanName: `Scenario ${data.length + 1}`,
      loanAmount: purchasePrice * 0.8,
      interestRate: 7,
      loanTerm: 30,
      downPayment: purchasePrice * 0.2,
      closingCosts: purchasePrice * 0.03,
    };
    onChange([...data, newLoan]);
    setActiveAccordion(newLoanId);
  };

  const removeLoan = (id: string) => {
    onChange(data.filter(loan => loan.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financing Options</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible value={activeAccordion} onValueChange={setActiveAccordion}>
          {data.map(loan => (
            <AccordionItem value={loan.id} key={loan.id}>
              <AccordionTrigger>{loan.loanName}</AccordionTrigger>
              <AccordionContent className="grid gap-6 pt-4">
                 <div className="grid gap-2">
                    <Label htmlFor={`loanName-${loan.id}`}>Scenario Name</Label>
                    <DebouncedInput id={`loanName-${loan.id}`} value={loan.loanName} onChange={val => handleLoanChange(loan.id, 'loanName', val)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor={`downPayment-${loan.id}`}>Down Payment</Label>
                    <DebouncedInput id={`downPayment-${loan.id}`} type="number" value={loan.downPayment} onChange={val => handleLoanChange(loan.id, 'downPayment', val)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`loanAmount-${loan.id}`}>Loan Amount</Label>
                    <DebouncedInput id={`loanAmount-${loan.id}`} type="number" value={loan.loanAmount} onChange={val => handleLoanChange(loan.id, 'loanAmount', val)} />
                  </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor={`interestRate-${loan.id}`}>Interest Rate (%)</Label>
                        <DebouncedInput id={`interestRate-${loan.id}`} type="number" value={loan.interestRate} onChange={val => handleLoanChange(loan.id, 'interestRate', val)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`loanTerm-${loan.id}`}>Loan Term (Years)</Label>
                        <DebouncedInput id={`loanTerm-${loan.id}`} type="number" value={loan.loanTerm} onChange={val => handleLoanChange(loan.id, 'loanTerm', val)} />
                    </div>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor={`closingCosts-${loan.id}`}>Closing Costs</Label>
                    <DebouncedInput id={`closingCosts-${loan.id}`} type="number" value={loan.closingCosts} onChange={val => handleLoanChange(loan.id, 'closingCosts', val)} />
                </div>
                <Button variant="outline" size="sm" onClick={() => removeLoan(loan.id)} className="w-fit">
                  <Trash2 className="mr-2 h-4 w-4" /> Remove Scenario
                </Button>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
      <CardFooter>
        <Button onClick={addLoan} variant="ghost" className="w-full">
          <PlusCircle className="mr-2 h-4 w-4" /> Add Financing Scenario
        </Button>
      </CardFooter>
    </Card>
  );
}
