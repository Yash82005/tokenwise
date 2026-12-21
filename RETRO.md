# TokenWise — Project Retrospective

> Review and personalize these answers before submission. Keep the details truthful to your actual development experience.

## 1. What was the hardest technical problem?

The hardest part was designing the cost optimization engine so that it could compare models without recommending options that violate workload quality requirements. A model with a lower token price is not automatically a suitable replacement. I had to represent quality tiers, workload types, token usage, and optimization assumptions separately.

I addressed this by keeping cost calculations in deterministic TypeScript functions and using schema validation for workload data. This separation also made the calculations easier to test independently from the AI intake feature.

## 2. What would you change about your architecture?

I would introduce a persistent backend earlier. The current application stores workloads in browser localStorage, which is useful for an MVP but does not support synchronization across devices or shared workspaces.

For a production version, I would use PostgreSQL with authentication and workspace-level access controls. I would also separate report generation, lead capture, and email delivery into dedicated server-side services.

## 3. What did you learn about building with LLMs?

I learned that an LLM should not be responsible for calculations that need predictable results. In TokenWise, Gemini extracts structured workload information from natural language, while Zod validates the extracted data and the cost engine performs the calculations.

I also learned that model output needs to be treated as untrusted input. It can contain missing, incorrect, or estimated values, so users should be able to review and edit the extracted fields before relying on them.

## 4. What would you prioritize with one more week?

I would prioritize verifying the model pricing catalog against official provider documentation, improving the quality-tier evidence, and adding more tests for optimization combinations.

After that, I would implement persistent backend storage, lead capture with abuse protection, and shareable public reports. I would also add browser-level tests and deploy the application so that the complete user journey could be evaluated.

## 5. How would you rate the project and your own contribution?

I would describe TokenWise as a working MVP rather than a production-ready product. It has a multi-provider model catalog, workload management, natural-language intake, schema validation, a deterministic cost engine, and automated unit tests.

My strongest contribution was connecting these pieces into one usable workflow and testing the core calculation and validation logic. The main areas still needing work are pricing verification, production infrastructure, public reporting, lead capture, and deployment.

I would rate the current implementation based on its working functionality and test coverage, while recognizing that production readiness requires additional engineering and validation.