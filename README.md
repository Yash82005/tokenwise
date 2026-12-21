# TokenWise — LLM Cost Optimizer

TokenWise is a web-based LLM cost optimization dashboard that helps teams estimate AI workload spending and explore potential savings. It combines a deterministic TypeScript cost engine, a multi-provider model catalog, workload management, and Gemini-powered natural-language workload intake.

## Features

- **Cost Dashboard:** View estimated monthly spend, optimized spend, monthly savings, and projected annual savings.
- **Workload Management:** Add, edit, and remove workloads.
- **Persistent Workloads:** Save workload configurations in browser localStorage.
- **AI Workload Intake:** Describe an AI workload in plain English and use Gemini to extract editable structured fields.
- **Input Validation:** Validate extracted workload information using Zod schemas.
- **Multi-provider Catalog:** OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- **Model Alternatives:** Compare available models against workload quality requirements.
- **Optimization Analysis:** Estimate savings from model selection and configured optimization assumptions.
- **Automated Tests:** Validate cost calculations and workload schemas using Vitest.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Zod | Schema validation |
| Vitest | Automated testing |
| Google Gemini API | Natural-language workload intake |

## Getting Started

### Prerequisites

- Node.js 22 or compatible version
- npm
- Git
- Google Gemini API key for AI workload intake

### Installation

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd tokenwise
npm install
```

Create `.env.local` in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never commit API keys or `.env.local` to Git.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npx tsc --noEmit` | Check TypeScript types |

## Project Structure

```text
tokenwise/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── intake/
│   │   │       └── route.ts
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   └── lib/
│       ├── cost-engine.ts
│       ├── model-pricing.ts
│       ├── workload-schema.ts
│       └── __tests__/
├── public/
├── MODEL_TIERS.md
├── PRICING_SOURCES.md
├── vitest.config.ts
├── package.json
└── README.md
```

## Cost Optimization

TokenWise uses deterministic calculations for cost estimation rather than asking an LLM to calculate financial results.

The optimization model considers:

1. **Model Downgrade:** Compare lower-cost models against minimum quality requirements.
2. **Prompt Caching:** Estimate savings using repeated-prefix and cache-hit assumptions.
3. **Batch Processing:** Model eligible requests using applicable batch pricing assumptions.
4. **Smart Routing:** Evaluate routing opportunities for eligible requests.
5. **Committed Capacity:** Do not assume unconfirmed committed-capacity discounts.

Actual savings depend on workload configuration, model pricing, provider terms, and quality requirements.

## AI Workload Intake

The AI intake endpoint accepts a plain-English description and uses Google Gemini to extract structured workload details.

The extracted information is validated using Zod before being presented for user review. Users can edit the draft before adding it to their workload list.

The endpoint is available at:

`POST /api/intake`

The Gemini API key must be configured through the server environment.

## Testing

Run:

```bash
npm test
npx tsc --noEmit
npm run build
```

Current verified test results:

- Cost engine tests: 19 passed.
- Workload schema tests: 7 passed.
- Total: 26 passed.

## Pricing and Quality Sources

Pricing and model quality assumptions are documented separately:

- [PRICING_SOURCES.md](PRICING_SOURCES.md)
- [MODEL_TIERS.md](MODEL_TIERS.md)

Pricing estimates should be verified against official provider documentation before making purchasing decisions.

## Screenshots

Add three genuine screenshots of the running application before submission:

- `docs/screenshots/dashboard.png`
- `docs/screenshots/workloads.png`
- `docs/screenshots/results.png`

## Demo Video

TODO: Add a genuine application walkthrough video link.

## Live Deployment

TODO: Add the public deployment URL.

## Engineering Decisions

1. **Next.js and TypeScript:** Provide a structured application with static typing.
2. **Separate Cost Engine:** Keep cost calculations independent of UI components for easier testing.
3. **Deterministic Calculations:** Keep financial calculations predictable and reproducible.
4. **Schema Validation:** Validate AI-generated workload data before accepting it.
5. **Conservative Assumptions:** Avoid treating unknown pricing or optimization benefits as guaranteed savings.

## Current Limitations

- Workload persistence currently uses browser localStorage rather than a shared backend database.
- Backend lead capture and transactional email still require implementation and verification.
- Public shareable reports and dynamic social preview images require implementation and verification.
- Pricing and model quality assumptions require ongoing verification.
- Production deployment and CI configuration require verification.

---

Built as a web development assignment project.