import { GoogleGenAI, Type } from "@google/genai";
import { MenuItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMenuFromDescription = async (
  description: string
): Promise<Omit<MenuItem, "id">[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a realistic restaurant menu based on this description: "${description}". 
      Return a list of items with realistic prices in KRW (South Korean Won). 
      Prices should be multiples of 100 or 1000.
      Categories should be simple (e.g., 메인, 식사, 음료, 사이드).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Name of the dish in Korean" },
              price: { type: Type.NUMBER, description: "Price in KRW" },
              category: { type: Type.STRING, description: "Category name in Korean" },
              description: { type: Type.STRING, description: "Short description of the dish" },
            },
            required: ["name", "price", "category"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as Omit<MenuItem, "id">[];
  } catch (error) {
    console.error("Failed to generate menu:", error);
    throw error;
  }
};
