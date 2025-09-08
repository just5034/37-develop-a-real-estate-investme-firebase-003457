// src/ai/flows/generate-comparable-properties.ts
'use server';

/**
 * @fileOverview Generates a list of comparable properties for a given investment property.
 *
 * - generateComparableProperties - A function that generates a list of comparable properties.
 * - GenerateComparablePropertiesInput - The input type for the generateComparableProperties function.
 * - GenerateComparablePropertiesOutput - The return type for the generateComparableProperties function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateComparablePropertiesInputSchema = z.object({
  propertyDescription: z
    .string()
    .describe('A detailed description of the investment property.'),
  location: z.string().describe('The location of the investment property.'),
  propertyType: z.string().describe('The type of property (e.g., single-family, multi-family).'),
  squareFootage: z.number().describe('The square footage of the property.'),
  yearBuilt: z.number().describe('The year the property was built.'),
  additionalFeatures: z
    .string()
    .optional()
    .describe('Any additional features of the property (e.g., pool, renovated kitchen).'),
});
export type GenerateComparablePropertiesInput = z.infer<typeof GenerateComparablePropertiesInputSchema>;

const GenerateComparablePropertiesOutputSchema = z.object({
  comparableProperties: z.array(
    z.object({
      address: z.string().describe('The address of the comparable property.'),
      price: z.number().describe('The estimated price of the comparable property.'),
      description: z.string().describe('A brief description of the comparable property.'),
      distance: z
        .string()
        .optional()
        .describe('Distance from the subject property.'),
    })
  ).describe('A list of comparable properties.'),
});
export type GenerateComparablePropertiesOutput = z.infer<typeof GenerateComparablePropertiesOutputSchema>;

export async function generateComparableProperties(
  input: GenerateComparablePropertiesInput
): Promise<GenerateComparablePropertiesOutput> {
  return generateComparablePropertiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateComparablePropertiesPrompt',
  input: {schema: GenerateComparablePropertiesInputSchema},
  output: {schema: GenerateComparablePropertiesOutputSchema},
  prompt: `You are an expert real estate analyst. Generate a list of comparable properties for the following investment property, considering its location, property type, square footage, year built, and features.

Investment Property Description: {{{propertyDescription}}}
Location: {{{location}}}
Property Type: {{{propertyType}}}
Square Footage: {{{squareFootage}}}
Year Built: {{{yearBuilt}}}
Additional Features: {{{additionalFeatures}}}

Format the output as a JSON array of comparable properties, including address, estimated price, and a brief description.
`,
});

const generateComparablePropertiesFlow = ai.defineFlow(
  {
    name: 'generateComparablePropertiesFlow',
    inputSchema: GenerateComparablePropertiesInputSchema,
    outputSchema: GenerateComparablePropertiesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
