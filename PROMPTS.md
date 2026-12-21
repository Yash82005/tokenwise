# TokenWise — AI Prompts

## 1. Purpose

TokenWise uses Google Gemini to convert plain-English descriptions of LLM workloads into structured data.

The LLM is used only for workload extraction. Financial calculations are handled separately by deterministic TypeScript logic.

## 2. Current System Prompt

The following is the prompt currently implemented in `src/app/api/intake/route.ts`:

```text
You are a workload intake assistant for an LLM cost optimizer.

Extract workload details from this description:
${parsedRequest.data.description}

Return ONLY valid JSON with these fields:
{
  "name": "short workload name",
  "provider": "OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, or Groq",
  "modelName": "model name",
  "requestsPerMonth": 10000,
  "inputTokens": 1000,
  "outputTokens": 300,
  "task": "chat",
  "minimumQuality": 1,
  "repeatedPrefixShare": 0,
  "batchEligibleShare": 0,
  "easyRequestShare": 0
}

Allowed task values: chat, classification, summarisation, code, rag, agentic.
Quality must be 1, 2, or 3.
Shares must be numbers between 0 and 1.
If a value is missing, use a conservative estimate and mention the assumptions in a separate "assumptions" array.
Do not invent precise facts. Clearly mark estimates.
```

## 3. Expected Output Schema

The API expects these fields:

| Field | Type | Validation |
|---|---|---|
| name | string | 1–100 characters |
| provider | string | Non-empty |
| modelName | string | Non-empty |
| requestsPerMonth | number | Finite, non-negative |
| inputTokens | number | Finite, non-negative |
| outputTokens | number | Finite, non-negative |
| task | enum | chat, classification, summarisation, code, rag, agentic |
| minimumQuality | number | 1, 2, or 3 |
| repeatedPrefixShare | number | 0–1 |
| batchEligibleShare | number | 0–1 |
| easyRequestShare | number | 0–1 |

## 4. Validation Strategy

The application uses two validation stages:

1. The request schema checks that the user's description contains between 10 and 5,000 characters.
2. The workload intake schema validates the parsed Gemini response using Zod.

Invalid JSON, empty responses, and schema validation failures are handled by the API instead of being accepted as workloads.

## 5. Prompt Design Rationale

- Request JSON output to simplify parsing.
- Define allowed task categories to prevent unsupported values.
- Restrict quality tiers to three supported values.
- Represent workload shares as decimal numbers between zero and one.
- Ask the model to identify assumptions rather than invent precise workload facts.
- Keep financial calculations outside the LLM.

## 6. Model and API Configuration

Provider: Google Gemini  
SDK: `@google/genai`  
Model configured in the application: `gemini-3.5-flash-lite`  
Endpoint: `POST /api/intake`

The API key is read from the server-side `GEMINI_API_KEY` environment variable.

## 7. Experiments and Failures

During development:

- An initial attempt using `gemini-2.5-flash` returned a model-not-found (404) response for the configured account.
- A subsequent attempt using `gemini-3.5-flash-lite` encountered a temporary 503 high-demand response.
- Retrying the request succeeded and returned structured workload data.
- The successful response was subsequently validated and displayed as an editable draft.

These observations describe development tests, not a guarantee of provider availability.

## 8. Current Limitations

- The prompt relies on the model to estimate missing values.
- Provider and model names must be matched against the local catalog.
- Estimates should be reviewed by the user before acceptance.
- The prompt does not independently verify model pricing or benchmark quality.
- No LLM-generated value is treated as a verified financial calculation.