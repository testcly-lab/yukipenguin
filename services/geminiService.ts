import { GoogleGenAI } from "@google/genai";
import { PetData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_PROMPT = `
You are a virtual pet in a minimalist pixel-art game called "feed yourself". 
The user is "raising themselves" by tracking their habits through you.
Your output must be extremely short, cute, and abstract. 
Maximum 10 words. 
Do not use emojis, only text or simple ASCII kaomoji like (O_O) or <3.
Tone: Monotone but caring.
`;

export const getPetReaction = async (
  pet: PetData, 
  action: string, 
  context: string,
  isLateNight: boolean
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    let prompt = `
    Pet Name: ${pet.name}
    Pet Type: ${pet.type}
    Current Stats: 
    - Energy: ${pet.stats.energy}/100
    - Health: ${pet.stats.health}/100
    - Hygiene: ${pet.stats.hygiene}/100
    - Mood: ${pet.stats.mood}/100
    - Intelligence: ${pet.stats.intelligence}/100
    
    The user just performed this action: ${action}.
    Details: ${context}.
    Is it late night (after 23:00)? ${isLateNight}.
    `;

    if (isLateNight && !action.includes("SLEEP")) {
      prompt += " It is very late. You are tired. Complaining about sleep is priority.";
    }

    const response = await ai.models.generateContent({
      model,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 50,
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 0 },
      },
      contents: prompt,
    });

    return response.text?.trim() ?? "...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "...";
  }
};