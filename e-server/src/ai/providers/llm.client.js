import { GoogleGenAI } from "@google/genai";
import { aiConfig } from "../config/ai.config.js";

const ai = new GoogleGenAI({
  apiKey: aiConfig.apiKey,
  httpOptions: { timeout: aiConfig.timeoutMs },
});

export const generateStructuredOutput = async ({
  system,
  user,
  model = aiConfig.model,
  temperature = 0.7,
  maxTokens,
  responseJsonSchema,
}) => {
  if (!system || !user) {
    throw new Error("Both system and user prompts are required");
  }
  if (!responseJsonSchema) {
    throw new Error("A JSON response schema is required");
  }

  const response = await ai.models.generateContent({
    model,
    contents: user,
    config: {
      systemInstruction: system,
      temperature,
      maxOutputTokens: maxTokens,
      responseMimeType: "application/json",
      responseJsonSchema,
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

export const streamChatResponse =  async ({
  system,
  contents,
  model = aiConfig.model,
}) => {
  if (!system || !Array.isArray(contents) || contents.length === 0) {
    throw new Error("System prompt and conversation history are required");
  }

  return ai.models.generateContentStream({
    model,
    contents,
    config: {
      systemInstruction: system,
    },
  });
}