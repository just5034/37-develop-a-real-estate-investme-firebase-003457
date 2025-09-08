"use server";

import { generateComparableProperties, GenerateComparablePropertiesInput } from "@/ai/flows/generate-comparable-properties";
import { suggestMissingFactors, SuggestMissingFactorsInput } from "@/ai/flows/suggest-missing-factors";

export async function getComparableProperties(input: GenerateComparablePropertiesInput) {
  try {
    const result = await generateComparableProperties(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error generating comparable properties:", error);
    return { success: false, error: "Failed to generate comparable properties." };
  }
}

export async function getMissingFactors(input: SuggestMissingFactorsInput) {
  try {
    const result = await suggestMissingFactors(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error suggesting missing factors:", error);
    return { success: false, error: "Failed to suggest missing factors." };
  }
}
