
export const aiConfig = {
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
  limits: {
    descriptionMaxTokens: 250,
  },
  timeoutMs: 20000,
};

if (!aiConfig.apiKey) {
  throw new Error("GEMINI_API_KEY is missing in .env");
}

if (!aiConfig.model) {
  throw new Error("GEMINI_MODEL is missing in .env");
}