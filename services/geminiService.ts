
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd handle this more gracefully.
  // For this context, we assume the key is available.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export async function analyzeSafetyReport(reportText: string): Promise<string> {
  const model = 'gemini-2.5-flash';
  
  const prompt = `
    Analyze the following airline safety incident report. 
    Your role is a senior aviation safety analyst.
    Provide a concise but thorough analysis.

    Incident Report:
    "${reportText}"

    ---

    Based on the report, provide the following in markdown format:

    ## Executive Summary
    A brief one-paragraph summary of the incident and its outcome.

    ## Potential Root Causes
    List 2-3 potential root causes. Be specific.

    ## Key Contributing Factors
    List any factors that may have contributed to the incident.

    ## Recommended Preventive Measures
    Suggest 3-5 specific, actionable preventive measures to mitigate future risks. Use a numbered list.
  `;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get analysis from AI service.");
  }
}
