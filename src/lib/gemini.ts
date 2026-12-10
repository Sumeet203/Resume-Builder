require('dotenv').config();
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey : process.env.GEMINI_API_KEY
});
console.log("Gemini Key",process.env.GEMINI_API_KEY)

export async function generateAiContent(prompt:string){
    console.log(process.env.GEMINI_API_KEY)
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    }); 
    return response.text;
}