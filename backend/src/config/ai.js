

const generateAIResponse = async (messages, options = {}) => {
  const AI_API_KEY = process.env.AI_API_KEY;

  const AI_BASE_URL = process.env.AI_BASE_URL || "https://api.openai.com/v1";

  const AI_MODEL = process.env.AI_MODEL || "gpt-4o-mini";

  if (!AI_API_KEY) {
    throw new Error("AI_API_KEY is missing from environment variables");
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("Messages must be a non-empty array");
  }

  const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 1500,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Failed to generate AI response"
    );
  }

  return data.choices?.[0]?.message?.content || "";
};

module.exports = {
  generateAIResponse,
};


