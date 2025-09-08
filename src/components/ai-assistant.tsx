"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Sparkles, Bot, AlertTriangle, Loader2, ListChecks } from 'lucide-react';
import type { AnalysisData } from '@/lib/types';
import { getComparableProperties } from '@/app/actions';
import { getMissingFactors } from '@/app/actions';
import type { GenerateComparablePropertiesOutput } from '@/ai/flows/generate-comparable-properties';
import type { SuggestMissingFactorsOutput } from '@/ai/flows/suggest-missing-factors';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/financial';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

interface AiAssistantProps {
  analysisData: AnalysisData;
}

export default function AiAssistant({ analysisData }: AiAssistantProps) {
  const [isLoadingComps, setIsLoadingComps] = useState(false);
  const [isLoadingFactors, setIsLoadingFactors] = useState(false);
  const [comparables, setComparables] = useState<GenerateComparablePropertiesOutput | null>(null);
  const [missingFactors, setMissingFactors] = useState<SuggestMissingFactorsOutput | null>(null);
  const { toast } = useToast();

  const handleFetchComps = async () => {
    setIsLoadingComps(true);
    setComparables(null);
    const { property } = analysisData;
    const input = {
      propertyDescription: `A ${property.propertyType} built in ${property.yearBuilt} with ${property.squareFootage} sqft.`,
      location: property.address,
      propertyType: property.propertyType,
      squareFootage: property.squareFootage,
      yearBuilt: property.yearBuilt,
    };
    const result = await getComparableProperties(input);
    if (result.success && result.data) {
      setComparables(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    }
    setIsLoadingComps(false);
  };

  const handleFetchFactors = async () => {
    setIsLoadingFactors(true);
    setMissingFactors(null);
    const { property, income, expenses, assumptions } = analysisData;
    const input = {
        propertyDetails: `Address: ${property.address}, Type: ${property.propertyType}, Year: ${property.yearBuilt}, Size: ${property.squareFootage} sqft`,
        financialAssumptions: `Rent: ${formatCurrency(income.monthlyRent)}/mo, Vacancy: ${assumptions.vacancyRate}%, Rent Growth: ${assumptions.rentGrowth}%`,
        marketConditions: `Assuming ${assumptions.propertyAppreciation}% annual appreciation.`,
    }
    const result = await getMissingFactors(input);
    if (result.success && result.data) {
      setMissingFactors(result.data);
    } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: result.error,
        });
    }
    setIsLoadingFactors(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-accent" />
          <span>AI Assistant</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleFetchComps} disabled={isLoadingComps || isLoadingFactors} className="w-full">
            {isLoadingComps ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ListChecks className="mr-2 h-4 w-4" />}
            Generate Comparables
            </Button>
            <Button onClick={handleFetchFactors} disabled={isLoadingComps || isLoadingFactors} variant="outline" className="w-full">
             {isLoadingFactors ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <AlertTriangle className="mr-2 h-4 w-4" />}
            Suggest Missing Factors
            </Button>
        </div>

        {(isLoadingComps || isLoadingFactors) && (
            <div className="flex justify-center items-center p-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )}

        {comparables && (
          <div className="mt-4">
            <h3 className="font-semibold font-headline mb-2">Comparable Properties</h3>
            <ScrollArea className="h-48 w-full rounded-md border p-4">
              <ul className="space-y-4">
                {comparables.comparableProperties.map((comp, index) => (
                  <li key={index} className="space-y-1">
                    <div className="flex justify-between font-medium">
                        <p>{comp.address}</p>
                        <p>{formatCurrency(comp.price)}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">{comp.description}</p>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        )}

        {missingFactors && (
            <div className="mt-4">
                <h3 className="font-semibold font-headline mb-2">Potential Missing Factors</h3>
                 <div className="rounded-md border bg-secondary/50 p-4 text-sm">
                    <p>{missingFactors.missingFactors}</p>
                 </div>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
