
import type { ModelPrice } from "./cost-engine";

export type PricingRecord = ModelPrice & {
  source: string;
  checkedAt: string;
  status: "verified" | "needs-verification";
};

export const MODEL_CATALOG: PricingRecord[] = [
  // OpenAI — prices per 1 million tokens
  {
    id: "gpt-5.4",
    provider: "OpenAI",
    name: "GPT-5.4",
    inputPerMillion: 2.5,
    outputPerMillion: 15,
    tier: 3,
    cacheReadMultiplier: 0.1,
    source: "https://developers.openai.com/api/docs/pricing",
    checkedAt: "2026-12-19",
    status: "verified",
  },
  {
    id: "gpt-5.4-mini",
    provider: "OpenAI",
    name: "GPT-5.4 mini",
    inputPerMillion: 0.75,
    outputPerMillion: 4.5,
    tier: 2,
    cacheReadMultiplier: 0.1,
    source: "https://developers.openai.com/api/docs/pricing",
    checkedAt: "2026-12-19",
    status: "verified",
  },
  {
    id: "gpt-5.4-nano",
    provider: "OpenAI",
    name: "GPT-5.4 nano",
    inputPerMillion: 0.2,
    outputPerMillion: 1.25,
    tier: 1,
    cacheReadMultiplier: 0.1,
    source: "https://developers.openai.com/api/docs/pricing",
    checkedAt: "2026-12-19",
    status: "verified",
  },

  // Anthropic
  {
    id: "claude-opus-5.5",
    provider: "Anthropic",
    name: "Claude Opus 5.5",
    inputPerMillion: 4,
    outputPerMillion: 20,
    tier: 3,
    cacheReadMultiplier: 0.05,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: "2026-12-19",
    status: "verified",
  },
  {
    id: "claude-sonnet-5.5",
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    inputPerMillion: 2,
    outputPerMillion: 10,
    tier: 2,
    cacheReadMultiplier: 0.05,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: "2026-12-19",
    status: "verified",
  },
  {
    id: "claude-haiku-5.5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    tier: 1,
    cacheReadMultiplier: 0.1,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: "2026-12-19",
    status: "verified",
  },

    // DeepSeek — peak pricing, USD per 1 million tokens
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    name: "DeepSeek V4 Pro",
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    tier: 3,
    cacheReadMultiplier: 0.044 / 1.32,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: "2026-12-21",
    status: "verified",
  },
  {
    id: "deepseek-v4-flash",
    provider: "DeepSeek",
    name: "DeepSeek V4.1 Flash",
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    tier: 2,
    cacheReadMultiplier: 0.006 / 0.3,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: "2026-12-21",
    status: "verified",
  },
    // Groq — GPT-OSS 120B, USD per 1 million tokens
  {
    id: "groq-gpt-oss-120b",
    provider: "Groq",
    name: "GPT-OSS 120B",
    inputPerMillion: 0.33,
    outputPerMillion: 0.71,
    tier: 2,
    cacheReadMultiplier: 0.17 / 0.33,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    checkedAt: "2026-12-21",
    status: "verified",
  }, 
    // Groq — GPT-OSS 20B, USD per 1 million tokens
  {
    id: "groq-gpt-oss-20b",
    provider: "Groq",
    name: "GPT-OSS 20B",
    inputPerMillion: 0.17,
    outputPerMillion: 0.36,
    tier: 1,
    cacheReadMultiplier: 0.09 / 0.17,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    checkedAt: "2026-12-21",
    status: "verified",
  }, // Mistral — USD per million tokens
  {
    id: "mistral-small-4",
    provider: "Mistral",
    name: "Mistral Small 4",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    tier: 2,
    source: "https://docs.mistral.ai/inference/pricing",
    checkedAt: "2026-12-21",
    status: "verified",
  },
  {
    id: "mistral-large-4",
    provider: "Mistral",
    name: "Mistral Large 4",
    inputPerMillion: 0.7,
    outputPerMillion: 2.1,
    tier: 3,
    cacheReadMultiplier: 0.1,
    source: "https://docs.mistral.ai/inference/pricing",
    checkedAt: "2026-12-21",
    status: "verified",
  },

  // Google Gemini — USD per 1 million tokens
  // Standard pricing for input contexts up to 200K tokens.
  {
    id: "gemini-2.5-pro",
    provider: "Google Gemini",
    name: "Gemini 2.5 Pro",
    inputPerMillion: 1.25,
    outputPerMillion: 10,
    tier: 3,
    cacheReadMultiplier: 0.1,
    batchDiscount: 0.5,
    source: "https://cloud.google.com/model-garden/pricing",
    checkedAt: "2026-12-21",
    status: "verified",
  },
  {
    id: "gemini-2.5-flash",
    provider: "Google Gemini",
    name: "Gemini 2.5 Flash",
    inputPerMillion: 0.3,
    outputPerMillion: 2.5,
    tier: 2,
    cacheReadMultiplier: 0.1,
    batchDiscount: 0.5,
    source: "https://cloud.google.com/model-garden/pricing",
    checkedAt: "2026-12-21",
    status: "verified",
  },
  {
    id: "gemini-2.5-flash-lite",
    provider: "Google Gemini",
    name: "Gemini 2.5 Flash Lite",
    inputPerMillion: 0.1,
    outputPerMillion: 0.4,
    tier: 1,
    cacheReadMultiplier: 0.1,
    batchDiscount: 0.5,
    source: "https://cloud.google.com/model-garden/pricing",
    checkedAt: "2026-12-21",
    status: "verified",
  },
];

export const getModelsByProvider = (provider: string) =>
  MODEL_CATALOG.filter(
    (model) => model.provider === provider
  );

export const getModelById = (id: string) =>
  MODEL_CATALOG.find((model) => model.id === id);
