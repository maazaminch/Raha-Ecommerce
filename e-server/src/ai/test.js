import "dotenv/config";
import { generateText } from "./providers/llm.client.js";
import { aiConfig } from "./config/ai.config.js";
import { systemPrompt, buildUserPrompt } from "./prompts/productDescription.prompt.js";

const result = await generateText({
  system: systemPrompt,
  user: buildUserPrompt({
    name: "Slim Leather Wallet",
    category: "Accessories",
    variants: ["Brown", "Black"],
  }),
  model: aiConfig.model,
  temperature: 1.5, // try 0, then 1.5
  maxTokens: 250,
});

console.log(result.text);
console.log(result.usage);