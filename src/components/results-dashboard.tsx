"use client";

import React from 'react';
import type { AnalysisResults } from '@/lib/types';
import { formatCurrency, formatPercent } from '@/lib/financial';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Banknote, Percent } from 'lucide-react';
import { Badge } from './ui/badge';

interface ResultsDashboardProps {
  results: AnalysisResults;
}

const MetricCard = ({ title, value, icon, subValue }: { title: string; value: string; icon: React.ReactNode; subValue?: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold font-headline">{value}</div>
      {subValue && <p className="text-xs text-muted-foreground">{subValue}</p>}
    </CardContent>
  </Card>
);

export default function ResultsDashboard({ results }: ResultsDashboardProps) {
  const { noi, capRate, financingResults } = results;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Net Operating Income" value={formatCurrency(noi)} icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} subValue="Annual" />
        <MetricCard title="Cap Rate" value={formatPercent(capRate)} icon={<Percent className="h-4 w-4 text-muted-foreground" />} />
        <MetricCard title="Total Cash Needed" value={financingResults.length > 0 ? formatCurrency(financingResults[0].totalCashNeeded) : '$0'} icon={<Banknote className="h-4 w-4 text-muted-foreground" />} subValue={financingResults.length > 0 ? `for ${financingResults[0].loanName}` : ''} />
        <MetricCard title="Annual Cash Flow" value={financingResults.length > 0 ? formatCurrency(financingResults[0].yearlyCashFlow) : '$0'} icon={financingResults.length > 0 && financingResults[0].yearlyCashFlow >= 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />} subValue={financingResults.length > 0 ? `for ${financingResults[0].loanName}` : ''}/>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Financing Scenario Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scenario</TableHead>
                <TableHead className="text-right">Monthly Payment</TableHead>
                <TableHead className="text-right">Cash on Cash</TableHead>
                <TableHead className="text-right">IRR</TableHead>
                <TableHead className="text-right">Total Cash Needed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {financingResults.map((loan, index) => (
                <TableRow key={loan.loanId}>
                  <TableCell className="font-medium">
                    {loan.loanName}
                    {index === 0 && <Badge variant="secondary" className="ml-2">Primary</Badge>}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(loan.monthlyPayment)}</TableCell>
                  <TableCell className="text-right">{formatPercent(loan.cashOnCashReturn)}</TableCell>
                  <TableCell className="text-right">{formatPercent(loan.irr)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(loan.totalCashNeeded)}</TableCell>
                </TableRow>
              ))}
               {financingResults.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No financing scenarios added.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
