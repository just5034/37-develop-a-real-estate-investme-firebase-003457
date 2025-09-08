'use server';

/**
 * @fileOverview AI flow to suggest potentially missing factors in a real estate investment analysis.
 *
 * - suggestMissingFactors - Function to trigger the suggestion of missing factors.
 * - SuggestMissingFactorsInput - Input type for the suggestMissingFactors function.
 * - SuggestMissingFactorsOutput - Output type for the suggestMissingFactors function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMissingFactorsInputSchema = z.object({
  propertyDetails: z
    .string()
    .describe('Detailed description of the property under analysis.'),
  financialAssumptions: z
    .string()
    .describe('Key financial assumptions used in the analysis (e.g., rent growth, vacancy rates).'),
  marketConditions: z
    .string()
    .describe('Description of the current market conditions relevant to the property.'),
});
export type SuggestMissingFactorsInput = z.infer<typeof SuggestMissingFactorsInputSchema>;

const SuggestMissingFactorsOutputSchema = z.object({
  missingFactors: z
    .string()
    .describe(
      'A list of potentially missing factors or considerations that could impact the investment analysis.'
    ),
});
export type SuggestMissingFactorsOutput = z.infer<typeof SuggestMissingFactorsOutputSchema>;

export async function suggestMissingFactors(input: SuggestMissingFactorsInput): Promise<SuggestMissingFactorsOutput> {
  return suggestMissingFactorsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMissingFactorsPrompt',
  input: {schema: SuggestMissingFactorsInputSchema},
  output: {schema: SuggestMissingFactorsOutputSchema},
  prompt: `You are a seasoned real estate investment advisor. Review the provided details of a potential real estate investment deal, including property details, financial assumptions, and market conditions. Identify and list any potentially missing factors or considerations that the investor should take into account to ensure a comprehensive and robust evaluation of the investment opportunity.

Property Details: {{{propertyDetails}}}
Financial Assumptions: {{{financialAssumptions}}}
Market Conditions: {{{marketConditions}}}

Consider factors related to property-specific risks, market dynamics, economic trends, and financial structuring.

Missing Factors:`,
});

const suggestMissingFactorsFlow = ai.defineFlow(
  {
    name: 'suggestMissingFactorsFlow',
    inputSchema: SuggestMissingFactorsInputSchema,
    outputSchema: SuggestMissingFactorsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
