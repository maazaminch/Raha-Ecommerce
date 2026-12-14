import { generateText } from "../providers/llm.client.js";
import { aiConfig } from "../config/ai.config.js";
import ApiError from "../../utils/apiError.js";
import {
  systemPrompt,
  buildUserPrompt,
  PROMPT_VERSION,
} from "../prompts/productDescription.prompt.js";

export const generateProductDescription = async (input) => {
  let result;
  try {
    result = await generateText({
      system: systemPrompt,
      user: buildUserPrompt(input),
      temperature: 0.7,
      maxTokens: aiConfig.limits.descriptionMaxTokens,
    });
  } catch (error) {
    console.error("[AI] Product description generation failed", error);
    throw new ApiError(503, "Unable to generate a product description right now");
  }

  console.info("[AI] productDescription", {
    promptVersion: PROMPT_VERSION,
    inputTokens: result.usage?.promptTokenCount,
    outputTokens: result.usage?.candidatesTokenCount,
  });

  return { description: result.text };
};