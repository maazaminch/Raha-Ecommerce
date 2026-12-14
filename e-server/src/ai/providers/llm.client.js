import { GoogleGenAI } from "@google/genai";
import { aiConfig } from "../config/ai.config.js";

const ai = new GoogleGenAI({
  apiKey: aiConfig.apiKey,
  httpOptions: { timeout: aiConfig.timeoutMs },
});

export const generateText = async ({
  system,
  user,
  model = aiConfig.model,
  temperature = 0.7,
  maxTokens,
}) => {
  if (!system || !user) {
    throw new Error("Both system and user prompts are required");
  }

  const response = await ai.models.generateContent({
    model,
    contents: user,
    config: {
      systemInstruction: system,
      temperature,
      maxOutputTokens: maxTokens,
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  return {
    text: response.text.trim(),
    usage: response.usageMetadata,
  };
};