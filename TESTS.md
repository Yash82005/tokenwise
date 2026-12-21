# TokenWise — Test Documentation

## 1. Test Setup

- Test framework: Vitest
- Language: TypeScript
- Validation library: Zod
- Test command: `npm test`

## 2. Cost Engine Tests

File: `src/lib/__tests__/cost-engine.test.ts`

The cost engine test suite covers:

1. Calculates current model cost correctly.
2. Selects the cheapest model meeting the minimum quality requirement.
3. Rejects models below the minimum quality requirement.
4. Returns zero savings when optimization is not possible.
5. Handles zero monthly requests.
6. Rejects negative request volumes.
7. Rejects invalid share values.
8. Handles missing current models.
9. Calculates portfolio totals correctly.
10. Does not assume committed-capacity discounts.
11. Applies caching only when a cache-hit rate is provided.
12. Applies batch discounts only to eligible requests.
13. Prevents routing from increasing estimated costs.
14. Prevents recommendations from crossing providers.
15. Returns alternatives ordered by monthly cost.
16. Excludes alternatives below the minimum quality requirement.
17. Marks the current model correctly.
18. Calculates monthly savings for each alternative.
19. Excludes alternatives from other providers.
20. Prevents Gemini caching and batch discounts from being stacked.

## 3. Workload Schema Tests

File: `src/lib/__tests__/workload-schema.test.ts`

The schema test suite covers:

1. Accepts a valid workload.
2. Rejects negative request volume.
3. Rejects share values greater than 1.
4. Rejects unsupported task types.
5. Rejects empty workload names.
6. Accepts valid extracted workload details.
7. Rejects invalid extracted share values.

## 4. Running Tests

Run all automated tests:

```bash
npm test
```

Run TypeScript type checking:

```bash
npx tsc --noEmit
```

Run the production build:

```bash
npm run build
```

## 5. Current Test Results

Latest verified test run:

- Cost engine: 20 tests passed.
- Workload schema: 7 tests passed.
- Total: 27 tests passed across 2 test files.

TypeScript type checking and the production build also completed successfully in earlier recorded runs.

## 6. Test Scope and Limitations

These tests cover deterministic cost calculations, optimization constraints, workload validation, and extracted workload schema validation.

They do not yet constitute full end-to-end testing of the application. In particular, automated browser tests, live Gemini API integration tests, lead-capture tests, and public-report tests are not included in the current test suites.