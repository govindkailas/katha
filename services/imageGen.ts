import { GoogleGenAI } from "@google/genai";
import { IMAGE_MODEL_NAME } from "../constants";

export async function generateIllustration(prompt: string): Promise<string | null> {
  // Always create a new client for the request
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_NAME,
      contents: {
        parts: [{ text: `Epic, cinematic, highly detailed digital painting in the style of classical Indian art and fantasy realism: ${prompt}` }]
      }
    });

    // Iterate through candidates to find the image part
    for (const candidate of response.candidates || []) {
      for (const part of candidate.content?.parts || []) {
        if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    return null;
  } catch (e) {
    console.error("Failed to generate image:", e);
    return null;
  }
}
