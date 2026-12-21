# Pricing Sources

All prices are in USD per 1 million tokens unless stated otherwise.

**Last checked:** 2026-12-21

Prices below are provider list prices. Actual billing can vary by region, context length, cache status, batch processing, and provider-specific conditions.

## 1. OpenAI

Official pricing:
https://developers.openai.com/api/docs/pricing

Official model pages:
- GPT-5.4: https://developers.openai.com/api/docs/models/gpt-5.4
- GPT-5.4 mini: https://developers.openai.com/api/docs/models/gpt-5.4-mini
- GPT-5.4 nano: https://developers.openai.com/api/docs/models/gpt-5.4-nano

| Model | Input | Cached input | Output | Status |
|---|---:|---:|---:|---|
| GPT-5.4 | $2.50 | $0.25 | $15.00 | Verified |
| GPT-5.4 mini | $0.75 | $0.075 | $4.50 | Verified |
| GPT-5.4 nano | $0.20 | $0.02 | $1.25 | Deprecated model; review |

Note: GPT-5.4 nano's official model page currently marks it deprecated. Review its availability before recommending it.

## 2. Anthropic

Official pricing:
https://platform.claude.com/docs/en/about-claude/pricing

Official model pages:
https://platform.claude.com/docs/en/models/opus-5-5/overview
https://platform.claude.com/docs/en/models/sonnet-5-5/overview

| Model | Input | Cache read | Output | Status |
|---|---:|---:|---:|---|
| Claude Opus 5.5 | $4.00 | $0.20 | $20.00 | Verified |
| Claude Sonnet 5.5 | $2.00 | $0.10 | $10.00 | Verified |
| Claude Haiku 5.5 | $0.10 | $0.01* | $0.50 | Verify cache conditions |

*Haiku cache pricing depends on prompt length and cache configuration. The calculator's single cache multiplier is an approximation.

## 3. DeepSeek

Official pricing:
https://api-docs.deepseek.com/quick_start/pricing/

| Model | Peak input | Peak cache hit | Peak output | Status |
|---|---:|---:|---:|---|
| DeepSeek V4 Pro | $1.32 | $0.044 | $3.96 | Verified |
| DeepSeek V4.1 Flash | $0.30 | $0.006 | $1.20 | Verified |

Notes:
- Calculations use peak rates.
- Off-peak rates are lower.
- The current Flash API model name is `deepseek-flash`.
- The legacy `deepseek-v4-flash` identifier is still accepted but has been retired and routes to the current Flash model.
- Time-based peak/off-peak pricing is not currently modeled by TokenWise.

## 4. Groq

Official model pages:
https://console.groq.com/docs/model/openai/gpt-oss-120b
https://console.groq.com/docs/model/openai/gpt-oss-20b

Official prompt caching documentation:
https://console.groq.com/docs/prompt-caching

| Model | Input | Cached input | Output | Status |
|---|---:|---:|---:|---|
| GPT-OSS 120B | $0.33 | $0.17 | $0.71 | Verified |
| GPT-OSS 20B | $0.17 | $0.09 | $0.36 | Verified |

Note: Groq prompt caching is automatic for supported models. Cache hits are not guaranteed, so actual savings depend on observed cache usage.

## 5. Mistral

Official pricing:
https://docs.mistral.ai/inference/pricing

Official model pages:
https://docs.mistral.ai/models/mistral-small-4-0-26-03
https://docs.mistral.ai/models/mistral-large-4-0

| Model | Input | Cached input | Output | Status |
|---|---:|---:|---:|---|
| Mistral Small 4 | $0.15 | Not listed | $0.60 | Verified |
| Mistral Large 4 | $0.70 | $0.07 | $2.10 | Verified |

Note: Do not assume caching discounts for Mistral Small 4 without provider confirmation.

## 6. Google Gemini

Official pricing references:
https://ai.google.dev/gemini-api/docs/pricing
https://cloud.google.com/model-garden/pricing

| Model | Catalog input | Catalog output | Status |
|---|---:|---:|---|
| Gemini 2.5 Pro | $1.25 | $10.00 | Needs verification |
| Gemini 2.5 Flash | $0.30 | $2.50 | Needs verification |
| Gemini 2.5 Flash Lite | $0.10 | $0.40 | Needs verification |

Important:
- Confirm the exact API product and model version before treating these prices as verified.
- Check context-length pricing, cached input pricing, and batch pricing separately.
- Do not assume every Google Cloud Model Garden price applies to the Gemini Developer API.
- The current catalog's cache and batch multipliers are provisional until verified against the applicable API pricing.

## Pricing assumptions and limitations

1. All calculations use USD and per-million-token rates.
2. Input and output tokens are priced separately.
3. Cached input is modeled separately where a provider documents a cache price.
4. DeepSeek estimates use peak pricing rather than time-dependent rates.
5. Batch discounts are applied only where supported and verified.
6. Cache savings require a cache-hit assumption; cache hits are not guaranteed.
7. Meterline's 20% committed-capacity discount is an assignment assumption, not a provider discount. It is not currently applied automatically by the cost engine.
8. The calculator uses simplified pricing models. It does not yet account for every regional, context-length, cache-write, or time-dependent pricing condition.
9. Model quality tiers are engineering assumptions and must not be interpreted as official provider rankings.
10. Prices should be checked again before production use.

## Verification policy

- **Verified:** Official provider documentation supports the listed base price.
- **Needs verification:** Exact model, API product, pricing condition, or cache/batch assumption requires further confirmation.
- **Deprecated:** The provider marks the model deprecated; it should be reviewed before recommendation.

This document records the pricing research used by the TokenWise prototype. It is not a guarantee of final billed costs.