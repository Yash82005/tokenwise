# TokenWise — Unit Economics

## 1. Business Model

TokenWise could operate as a subscription-based SaaS product for teams that use large language models. The initial product would offer workload analysis, model comparisons, and estimated optimization opportunities.

A future paid plan could include multiple workspaces, saved reports, historical cost analysis, team collaboration, and advanced optimization recommendations. These are proposed features and are not currently implemented in the MVP.

## 2. Value Delivered

The product's main value is helping engineering teams identify potential reductions in LLM API spending.

For each workload, TokenWise estimates current model costs and compares them with alternatives that meet the configured quality requirement. It can also account for eligible caching, batch processing, and routing assumptions where supported by the calculation engine.

Estimated savings are not guaranteed savings. Actual results depend on real traffic, provider pricing, model quality, and implementation details.

## 3. Revenue Assumptions

A possible pricing structure for future validation:

- Free: limited workload analysis for individual developers.
- Pro: a proposed monthly subscription for individual developers and small teams.
- Team: a proposed higher-priced plan with shared workspaces and collaboration.
- Enterprise: custom pricing for organizations requiring access controls and dedicated support.

These are pricing hypotheses, not current plans or observed customer willingness to pay. They should be tested through interviews and early customer feedback.

## 4. Main Cost Drivers

Potential operating costs include:

- LLM API usage for natural-language workload intake.
- Database hosting and storage.
- Application hosting and server execution.
- Transactional email delivery.
- Monitoring, logging, and error tracking.
- Customer support and maintenance.

The current MVP uses browser localStorage for workload persistence and Gemini for AI intake. It does not yet have the complete production infrastructure required for a paid SaaS product.

## 5. Cost-Control Strategy

The product should keep AI usage limited to tasks where language understanding is useful. Cost calculations should remain deterministic and run in application code rather than using an LLM.

Additional safeguards should include request validation, input-size limits, rate limiting, API usage monitoring, and daily spending limits.

The application should also cache reusable data such as model pricing metadata, while ensuring that displayed prices include their source and verification date.

## 6. Contribution Margin

A future subscription model should aim for positive contribution margin after variable infrastructure and service costs.

Contribution margin can be estimated as:

Revenue per customer minus variable costs per customer.

Important variables include AI intake calls, database usage, report generation, email volume, and support requirements. Actual margins cannot be calculated reliably until real usage and infrastructure costs are measured.

## 7. Validation Plan

Before setting final prices, I would interview AI startup founders and engineering teams to understand:

- Their current monthly LLM spending.
- How they select models for different tasks.
- Whether they already use caching, batching, or routing.
- How often they review infrastructure costs.
- Whether they would pay for independent cost analysis.

The goal is to validate willingness to pay and measure whether TokenWise recommendations lead to meaningful, measurable savings.