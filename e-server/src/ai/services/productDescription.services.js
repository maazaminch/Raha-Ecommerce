import { generateStructuredOutput } from "../providers/llm.client.js";
import { aiConfig } from "../config/ai.config.js";
import ApiError from "../../utils/apiError.js";
import {
  productDescriptionOutputSchema,
  productDescriptionResponseSchema,
} from "../validators/productDescription.validator.js";
import {
  systemPrompt,
  buildUserPrompt,
  PROMPT_VERSION,
} from "../prompts/productDescription.prompt.js";

export const generateProductDescription = async (input) => {
  let result;
  try {
    result = await generateStructuredOutput({
      system: systemPrompt,
      user: buildUserPrompt(input),
      temperature: 0.7,
      maxTokens: aiConfig.limits.descriptionMaxTokens,
      responseJsonSchema: productDescriptionResponseSchema,
    });
  } catch (error) {
    console.error("[AI] Product description generation failed", error);
    throw new ApiError(503, "Unable to generate a product description right now");
  }

  let generatedOutput;
  try {
    generatedOutput = JSON.parse(result.text);
  } catch (error) {
    console.error("[AI] Product description response was not valid JSON", error);
    throw new ApiError(502, "AI returned an invalid product description");
  }

  const parsedOutput = productDescriptionOutputSchema.safeParse(generatedOutput);
  if (!parsedOutput.success) {
    console.error(
      "[AI] Product description response did not match its schema",
      parsedOutput.error
    );
    throw new ApiError(502, "AI returned an invalid product description");
  }

  console.info("[AI] productDescription", {
    promptVersion: PROMPT_VERSION,
    inputTokens: result.usage?.promptTokenCount,
    outputTokens: result.usage?.candidatesTokenCount,
  });

  const description = [
    parsedOutput.data.intro,
    ...parsedOutput.data.highlights.map((highlight) => `• ${highlight}`),
  ].join("\n\n");

  return { description };
};