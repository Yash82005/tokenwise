
import { describe, it, expect } from "vitest";
import {
  calculateWorkload,
  calculatePortfolio,
  getTopModelAlternatives,
  type ModelPrice,
  type WorkloadInput,
} from "../cost-engine";

const catalog: ModelPrice[] = [
  {
    id: "premium",
    provider: "Test",
    name: "Premium Model",
    inputPerMillion: 10,
    outputPerMillion: 20,
    tier: 3,
  },
  {
    id: "budget",
    provider: "Test",
    name: "Budget Model",
    inputPerMillion: 1,
    outputPerMillion: 2,
    tier: 2,
    cacheReadMultiplier: 0.1,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
  },
  {
    id: "basic",
    provider: "Test",
    name: "Basic Model",
    inputPerMillion: 0.1,
    outputPerMillion: 0.2,
    tier: 1,
  },
];

const workload: WorkloadInput = {
  id: "test-1",
  name: "Test workload",
  currentModelId: "premium",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  minimumQuality: 2,
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
  easyRequestShare: 0,
};

describe("TokenWise cost engine", () => {
  it("calculates the current model cost correctly", () => {
    const result = calculateWorkload(workload, catalog);
    expect(result.currentCost).toBe(20);
  });

  it("selects the cheapest model meeting minimum quality", () => {
    const result = calculateWorkload(workload, catalog);
    expect(result.recommendedModel).toBe("Budget Model");
  });

  it("does not select a model below minimum quality", () => {
    const result = calculateWorkload(workload, catalog);
    expect(result.recommendedModel).not.toBe("Basic Model");
  });

  it("returns zero savings when no optimization is possible", () => {
    const input = { ...workload, minimumQuality: 3 as const };
    const result = calculateWorkload(input, catalog);
    expect(result.savings).toBe(0);
  });

  it("supports zero monthly requests", () => {
    const input = { ...workload, requestsPerMonth: 0 };
    const result = calculateWorkload(input, catalog);
    expect(result.currentCost).toBe(0);
    expect(result.finalCost).toBe(0);
  });

  it("rejects negative request volumes", () => {
    const input = { ...workload, requestsPerMonth: -1 };
    expect(() => calculateWorkload(input, catalog)).toThrow(
      "Workload volumes must be finite and non-negative."
    );
  });

  it("rejects invalid share values", () => {
    const input = { ...workload, batchEligibleShare: 1.5 };
    expect(() => calculateWorkload(input, catalog)).toThrow(
      "Workload shares must be between 0 and 1."
    );
  });

  it("throws when the current model is missing", () => {
    const input = { ...workload, currentModelId: "missing-model" };
    expect(() => calculateWorkload(input, catalog)).toThrow(
      "Current model not found: missing-model"
    );
  });

  it("calculates portfolio totals correctly", () => {
    const result = calculatePortfolio([workload, workload], catalog);
    expect(result.currentMonthlySpend).toBe(40);
    expect(result.monthlySavings).toBe(36);
    expect(result.annualSavings).toBe(432);
    expect(result.lines).toHaveLength(2);
  });

  it("does not assume committed-capacity discounts", () => {
    const result = calculateWorkload(workload, catalog);
    expect(result.leverSavings.committedCapacity).toBe(0);
    expect(result.finalCost).toBe(result.afterRouting);
  });
});

describe("Optimization safeguards", () => {
  it("applies caching only when a cache-hit rate is provided", () => {
    const input = {
      ...workload,
      repeatedPrefixShare: 0.5,
      cacheHitRate: 1,
    };

    const result = calculateWorkload(input, catalog);

    expect(result.afterCaching).toBe(1.55);
    expect(result.afterCaching).toBeLessThan(result.afterDowngrade);
  });

  it("applies batch discounts only to eligible requests", () => {
    const input = {
      ...workload,
      batchEligibleShare: 0.5,
    };

    const result = calculateWorkload(input, catalog);

    expect(result.afterBatch).toBe(1.5);
  });

  it("never allows routing to increase the estimated cost", () => {
    const input = {
      ...workload,
      task: "classification" as const,
      minimumQuality: 2 as const,
      easyRequestShare: 0.5,
    };

    const result = calculateWorkload(input, catalog);

    expect(result.afterRouting).toBeLessThanOrEqual(result.afterBatch);
  });
});

describe("Provider restrictions", () => {
  it("never recommends a model from a different provider", () => {
    const providerCatalog: ModelPrice[] = [
      {
        id: "openai-premium",
        provider: "OpenAI",
        name: "OpenAI Premium",
        inputPerMillion: 10,
        outputPerMillion: 20,
        tier: 3,
      },
      {
        id: "openai-budget",
        provider: "OpenAI",
        name: "OpenAI Budget",
        inputPerMillion: 2,
        outputPerMillion: 4,
        tier: 2,
      },
      {
        id: "anthropic-cheap",
        provider: "Anthropic",
        name: "Anthropic Cheap",
        inputPerMillion: 0.1,
        outputPerMillion: 0.2,
        tier: 2,
      },
    ];

    const result = calculateWorkload(
      {
        ...workload,
        currentModelId: "openai-premium",
        minimumQuality: 2,
      },
      providerCatalog
    );

    expect(result.recommendedModel).toBe("OpenAI Budget");
    expect(result.recommendedModel).not.toBe("Anthropic Cheap");
  });
});

describe("Top model alternatives", () => {
  it("returns alternatives ordered by lowest monthly cost", () => {
    const alternatives = getTopModelAlternatives(workload, catalog, 3);

    expect(alternatives[0].id).toBe("budget");
    expect(alternatives[1].id).toBe("premium");
  });

  it("excludes models below the minimum quality requirement", () => {
    const alternatives = getTopModelAlternatives(workload, catalog, 3);

    expect(alternatives.some((model) => model.id === "basic")).toBe(false);
  });

  it("marks the current model correctly", () => {
    const alternatives = getTopModelAlternatives(workload, catalog, 3);

    const current = alternatives.find((model) => model.isCurrent);

    expect(current?.id).toBe("premium");
  });

  it("calculates monthly savings for each alternative", () => {
    const alternatives = getTopModelAlternatives(workload, catalog, 3);

    const budget = alternatives.find((model) => model.id === "budget");

    expect(budget?.monthlyCost).toBe(2);
    expect(budget?.monthlySavings).toBe(18);
  });

  it("does not return alternatives from another provider", () => {
    const providerCatalog: ModelPrice[] = [
      ...catalog,
      {
        id: "other-provider",
        provider: "Other",
        name: "Other Provider Model",
        inputPerMillion: 0.01,
        outputPerMillion: 0.02,
        tier: 3,
      },
    ];

    const alternatives = getTopModelAlternatives(
      workload,
      providerCatalog,
      3
    );

    expect(
      alternatives.every((model) => model.provider === "Test")
    ).toBe(true);
  });
});

describe("Gemini discount safeguards", () => {
  it("does not stack caching and batch discounts", () => {
    const geminiCatalog: ModelPrice[] = [
      {
        id: "gemini-current",
        provider: "Google Gemini",
        name: "Gemini Pro",
        inputPerMillion: 1.25,
        outputPerMillion: 10,
        tier: 3,
        cacheReadMultiplier: 0.1,
        batchDiscount: 0.5,
      },
    ];

    const input: WorkloadInput = {
      ...workload,
      currentModelId: "gemini-current",
      minimumQuality: 3,
      repeatedPrefixShare: 0.5,
      cacheHitRate: 1,
      batchEligibleShare: 1,
    };

    const result = calculateWorkload(input, geminiCatalog);

    // Gemini should receive one optimization discount, not both.
    expect(result.afterBatch).toBe(result.afterCaching);
  });
});
