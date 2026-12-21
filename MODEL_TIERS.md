# Model Quality Tiers

## Purpose

TokenWise uses simplified quality tiers to prevent recommendations from selecting a model below a workload's minimum quality requirement.

These tiers are manual engineering classifications for the prototype. They are not official provider rankings, independently measured benchmark scores, or proof that models from different providers are equivalent.

## Tier definitions

| Tier | Description | Intended workloads |
|---|---|---|
| 1 | Lightweight | Simple classification, extraction, basic summaries, straightforward tasks |
| 2 | General purpose | Everyday chat, summarisation, moderate reasoning, standard coding assistance |
| 3 | Advanced | Complex reasoning, difficult coding, multi-step analysis, demanding agentic workloads |

A higher tier represents a more demanding capability category. It does not guarantee better performance for every task.

## Current model classifications

| Provider | Model | Tier | Classification rationale |
|---|---|---:|---|
| OpenAI | GPT-5.4 | 3 | Advanced general-purpose model |
| OpenAI | GPT-5.4 mini | 2 | Smaller general-purpose model |
| OpenAI | GPT-5.4 nano | 1 | Lightweight model; deprecated and should not be selected for new deployments without availability review |
| Anthropic | Claude Opus 5.5 | 3 | Advanced reasoning and complex tasks |
| Anthropic | Claude Sonnet 5.5 | 2 | General-purpose balance |
| Anthropic | Claude Haiku 5.5 | 1 | Lightweight workloads |
| DeepSeek | DeepSeek V4 Pro | 3 | Advanced model classification |
| DeepSeek | DeepSeek V4.1 Flash | 2 | Faster general-purpose classification |
| Groq | GPT-OSS 120B | 2 | General-purpose open-weight model |
| Groq | GPT-OSS 20B | 1 | Lightweight open-weight model |
| Mistral | Mistral Small 4 | 2 | General-purpose model |
| Mistral | Mistral Large 4 | 3 | Advanced general-purpose model |
| Google Gemini | Gemini 2.5 Pro | 3 | Advanced reasoning classification |
| Google Gemini | Gemini 2.5 Flash | 2 | General-purpose classification |
| Google Gemini | Gemini 2.5 Flash Lite | 1 | Lightweight classification |

## Task suitability assumptions

These are initial routing assumptions, not measured benchmark results.

| Task type | Suggested minimum tier | Reason |
|---|---:|---|
| Classification | 1 | Often follows a constrained output schema |
| Summarisation | 1 | Basic summarisation can use lightweight models |
| Chat | 2 | General-purpose conversational quality |
| RAG | 2 | Requires grounded responses using retrieved context |
| Code | 2 | Requires code understanding and generation |
| Agentic | 3 | Multi-step tool use and decision-making can require stronger models |

Users can raise the minimum quality requirement for individual workloads.

## Current optimization safeguards

The current cost engine:

1. Excludes models below the workload's minimum quality tier.
2. Restricts downgrade recommendations to the same provider as the current model.
3. Restricts automatic routing to classification and summarisation workloads.
4. Requires routing candidates to meet the minimum quality tier.
5. Selects the lowest estimated-cost eligible model within the provider catalog.
6. Can retain the current model when no cheaper eligible model exists.

The engine does not currently perform cross-provider quality comparisons or automatically verify that a model is available for a particular API account.

## Official model documentation

The following sources describe provider models and capabilities. They are not direct evidence for the manually assigned numerical tiers.

- OpenAI: https://developers.openai.com/api/docs/models
- Anthropic: https://platform.claude.com/docs/en/about-claude/models/overview
- DeepSeek: https://api-docs.deepseek.com/
- Groq: https://console.groq.com/docs/models
- Mistral: https://docs.mistral.ai/models/
- Google Gemini: https://ai.google.dev/gemini-api/docs/models

## Future validation plan

A more reliable quality classification process should:

1. Create representative prompts for each supported task type.
2. Run identical test cases across candidate models.
3. Evaluate correctness, instruction following, latency, and output consistency.
4