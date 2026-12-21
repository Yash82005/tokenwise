# TokenWise — Architecture

## 1. System Overview

TokenWise is a Next.js application for estimating LLM workload costs and identifying potential optimization opportunities.

The application separates the user interface, workload validation, AI-assisted intake, model pricing data, and deterministic cost calculations.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[User Browser] --> B[Next.js Dashboard]
    B --> C[Workload Management]
    B --> D[AI Intake API]
    C --> E[localStorage]
    D --> F[Google Gemini API]
    D --> G[Zod Validation]
    G --> B
    B --> H[Model Pricing Catalog]
    B --> I[Cost Calculation Engine]
    I --> J[Optimization Results]
```

## 3. Request Flow

### Manual Workload Entry

1. The user creates or edits a workload.
2. The dashboard stores the workload in React state.
3. Workload configurations are persisted in browser localStorage.
4. The cost calculation layer processes workload data.
5. The dashboard displays estimated costs and optimization results.

### AI-Assisted Workload Entry

1. The user enters a plain-English workload description.
2. The frontend sends a POST request to `/api/intake`.
3. The API validates the description length.
4. Google Gemini extracts structured workload information.
5. The response is parsed as JSON.
6. Zod validates the extracted fields.
7. The user reviews and edits the resulting draft.
8. The accepted workload is added to the dashboard.

## 4. Technology Choices

| Technology | Reason |
|---|---|
| Next.js | Application framework and API routes |
| React | Interactive dashboard |
| TypeScript | Type safety |
| Tailwind CSS | UI styling |
| Zod | Runtime input validation |
| Vitest | Unit testing |
| Google Gemini | Natural-language workload extraction |
| localStorage | Initial browser-side persistence |

## 5. Cost Calculation

Financial calculations are deterministic and should not depend on LLM-generated cost estimates.

The pricing catalog supplies model pricing data. Workload parameters provide request volume, token usage, task category, quality requirements, and optimization assumptions.

The cost engine calculates workload and portfolio costs using these inputs.

## 6. Data Storage

The current application uses browser localStorage for workload persistence.

This is appropriate for a prototype but has limitations:

- Data is specific to a browser and device.
- Clearing browser storage removes saved workloads.
- There is no shared workspace database.
- Multiple users cannot collaborate on the same workload data.

A production version could use Supabase or PostgreSQL with authenticated workspace access.

## 7. Cost and Latency Considerations

- Cost calculations should remain local and deterministic wherever possible.
- AI intake should be invoked only when the user requests it.
- Input length is limited to reduce unnecessary API usage.
- AI responses are validated before being accepted.
- API failures should not prevent manual workload entry.
- Pricing data should be refreshed and verified against provider sources.

## 8. Scaling to 10,000 Reports Per Day

The following is a proposed production architecture, not a currently implemented capability.

For 10,000 reports per day:

1. Deploy the Next.js application behind a CDN.
2. Use PostgreSQL or Supabase for report and workspace storage.
3. Add authentication and workspace-level access control.
4. Cache verified pricing catalog data.
5. Use rate limiting for AI intake and report generation.
6. Apply request-size limits and API quotas.
7. Generate social preview images through a server-side rendering endpoint.
8. Monitor API errors, latency, and AI usage costs.

10,000 reports per day averages approximately 0.116 reports per second, but peak traffic could be substantially higher.

## 9. Current Architecture Limitations

The current implementation is a prototype.

Shared database persistence, authentication, lead capture, transactional email, public report sharing, and production monitoring are not claimed as implemented.

These are planned extensions for a production-ready version.