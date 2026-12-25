import { GoogleGenAI } from "@google/genai";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({ apiKey });
}

export async function generateAiContent(prompt: string): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });
  const text = response.text?.trim();
  if (!text) {
    throw new Error("Empty response from Gemini AI.");
  }
  return text;
}
