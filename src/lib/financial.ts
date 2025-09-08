import type { AnalysisData, FinancingData, AnalysisResults, YearlyProjection, LoanAmortization, FinancingResult } from './types';

// Helper to calculate monthly loan payment
const calculateMonthlyPayment = (principal: number, annualRate: number, years: number): number => {
  if (annualRate <= 0 || years <= 0 || principal <= 0) return 0;
  const monthlyRate = annualRate / 100 / 12;
  const numberOfPayments = years * 12;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
};

// Helper to calculate IRR using a simple iterative method
const calculateIRR = (cashFlows: number[]): number => {
    const maxIterations = 1000;
    const tolerance = 1e-6;
    let guess = 0.1;

    for (let i = 0; i < maxIterations; i++) {
        let npv = 0;
        let dNpv = 0;
        for (let t = 0; t < cashFlows.length; t++) {
            npv += cashFlows[t] / Math.pow(1 + guess, t);
            dNpv -= (t * cashFlows[t]) / Math.pow(1 + guess, t + 1);
        }
        const newGuess = guess - npv / dNpv;
        if (Math.abs(newGuess - guess) < tolerance) {
            return newGuess * 100;
        }
        guess = newGuess;
    }
    return 0; // Failed to converge
};


export const runAnalysis = (data: AnalysisData): AnalysisResults => {
  const { property, financing, income, expenses, assumptions } = data;

  const grossScheduledIncome = (income.monthlyRent + income.otherMonthlyIncome) * 12;
  const effectiveGrossIncome = grossScheduledIncome * (1 - assumptions.vacancyRate / 100);
  const totalOperatingExpenses = expenses.propertyTaxes + expenses.insurance + expenses.maintenance + (effectiveGrossIncome * (expenses.managementFee / 100)) + expenses.otherExpenses;
  const noi = effectiveGrossIncome - totalOperatingExpenses;
  const capRate = property.purchasePrice > 0 ? (noi / property.purchasePrice) * 100 : 0;

  const financingResults: FinancingResult[] = financing.map(loan => {
    const monthlyPayment = calculateMonthlyPayment(loan.loanAmount, loan.interestRate, loan.loanTerm);
    const totalDebtService = monthlyPayment * 12;
    const totalCashNeeded = loan.downPayment + loan.closingCosts;
    const cashFlow = noi - totalDebtService;
    
    const cashOnCashReturn = totalCashNeeded > 0 ? (cashFlow / totalCashNeeded) * 100 : 0;

    // Projections & IRR
    const projections: YearlyProjection[] = [];
    const cashFlowsForIRR: number[] = [-totalCashNeeded];
    let currentGSI = grossScheduledIncome;
    let currentExpenses = totalOperatingExpenses - (effectiveGrossIncome * (expenses.managementFee / 100)); // remove mgmt fee from base for projection

    for (let year = 1; year <= assumptions.holdingPeriod; year++) {
      const effectiveGSI = currentGSI * (1 - assumptions.vacancyRate / 100);
      const managementFeeExpense = effectiveGSI * (expenses.managementFee / 100);
      const yearlyOpEx = currentExpenses + managementFeeExpense;
      const yearlyNOI = effectiveGSI - yearlyOpEx;
      const yearlyCashFlow = yearlyNOI - totalDebtService;
      
      projections.push({
        year,
        grossScheduledIncome: currentGSI,
        effectiveGrossIncome: effectiveGSI,
        operatingExpenses: yearlyOpEx,
        noi: yearlyNOI,
        debtService: totalDebtService,
        cashFlow: yearlyCashFlow
      });
      
      cashFlowsForIRR.push(yearlyCashFlow);

      // Increment for next year
      currentGSI *= (1 + assumptions.rentGrowth / 100);
      currentExpenses *= (1 + assumptions.expenseGrowth / 100);
    }

    // Add sale proceeds to last cash flow
    const futureSalePrice = property.purchasePrice * Math.pow(1 + assumptions.propertyAppreciation / 100, assumptions.holdingPeriod);
    let remainingBalance = loan.loanAmount;
    for (let i = 0; i < assumptions.holdingPeriod * 12; i++) {
        const interestPayment = remainingBalance * (loan.interestRate / 100 / 12);
        const principalPayment = monthlyPayment - interestPayment;
        remainingBalance -= principalPayment;
    }
    const saleProceeds = futureSalePrice - remainingBalance;
    cashFlowsForIRR[cashFlowsForIRR.length - 1] += saleProceeds;
    
    const irr = calculateIRR(cashFlowsForIRR);

    // Amortization Schedule
    const amortization: LoanAmortization[] = [];
    let balance = loan.loanAmount;
    let yearlyPrincipal = 0;
    let yearlyInterest = 0;

    for (let year = 1; year <= loan.loanTerm; year++) {
      yearlyPrincipal = 0;
      yearlyInterest = 0;
      for (let month = 1; month <= 12; month++) {
        const interestPayment = balance * (loan.interestRate / 100 / 12);
        const principalPayment = monthlyPayment - interestPayment;
        balance -= principalPayment;
        yearlyPrincipal += principalPayment;
        yearlyInterest += interestPayment;
      }
      amortization.push({
        year,
        principal: yearlyPrincipal,
        interest: yearlyInterest,
        remainingBalance: balance,
      });
    }

    return {
      loanId: loan.id,
      loanName: loan.loanName,
      monthlyPayment,
      totalCashNeeded,
      cashFlow: cashFlow,
      yearlyCashFlow: cashFlow,
      cashOnCashReturn,
      projections,
      irr,
      amortization
    };
  });


  return {
    grossScheduledIncome,
    effectiveGrossIncome,
    totalOperatingExpenses,
    noi,
    capRate,
    financingResults,
  };
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatPercent = (value: number) => {
    if (isNaN(value) || !isFinite(value)) {
        return '0.00%';
    }
  return `${value.toFixed(2)}%`;
};
