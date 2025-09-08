export interface PropertyData {
  address: string;
  purchasePrice: number;
  squareFootage: number;
  propertyType: string;
  yearBuilt: number;
}

export interface FinancingData {
  id: string;
  loanName: string;
  loanAmount: number;
  interestRate: number;
  loanTerm: number;
  downPayment: number;
  closingCosts: number;
}

export interface IncomeData {
  monthlyRent: number;
  otherMonthlyIncome: number;
}

export interface ExpenseData {
  propertyTaxes: number;
  insurance: number;
  maintenance: number;
  managementFee: number;
  otherExpenses: number;
}

export interface Assumptions {
  rentGrowth: number;
  expenseGrowth: number;
  propertyAppreciation: number;
  vacancyRate: number;
  holdingPeriod: number;
}

export interface AnalysisData {
  property: PropertyData;
  financing: FinancingData[];
  income: IncomeData;
  expenses: ExpenseData;
  assumptions: Assumptions;
}

export interface LoanAmortization {
  year: number;
  principal: number;
  interest: number;
  remainingBalance: number;
}

export interface YearlyProjection {
  year: number;
  grossScheduledIncome: number;
  effectiveGrossIncome: number;
  operatingExpenses: number;
  noi: number;
  debtService: number;
  cashFlow: number;
}

export interface AnalysisResults {
  grossScheduledIncome: number;
  effectiveGrossIncome: number;
  totalOperatingExpenses: number;
  noi: number;
  capRate: number;
  financingResults: FinancingResult[];
}

export interface FinancingResult {
  loanId: string;
  loanName: string;
  monthlyPayment: number;
  totalCashNeeded: number;
  cashFlow: number;
  yearlyCashFlow: number;
  cashOnCashReturn: number;
  projections: YearlyProjection[];
  irr: number;
  amortization: LoanAmortization[];
}
