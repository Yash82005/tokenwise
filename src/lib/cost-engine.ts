
export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityTier = 1 | 2 | 3;

export type ModelPrice = {
  id: string;
  provider: string;
  name: string;
  inputPerMillion: number;
  outputPerMillion: number;
  tier: QualityTier;
  cacheReadMultiplier?: number;
  cacheWriteMultiplier?: number;
  batchDiscount?: number;
};

export type WorkloadInput = {
  id: string;
  name: string;
  currentModelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  minimumQuality: QualityTier;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  easyRequestShare: number;
  cacheHitRate?: number;
};

export type CostBreakdown = {
  workloadId: string;
  currentModel: string;
  recommendedModel: string;
  currentCost: number;
  afterDowngrade: number;
  afterCaching: number;
  afterBatch: number;
  afterRouting: number;
  finalCost: number;
  savings: number;
  savingsPercent: number;
  leverSavings: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    committedCapacity: number;
  };
  explanation: string[];
};

const PER_MILLION = 1_000_000;

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validateModel(model: ModelPrice): void {
  const prices = [model.inputPerMillion, model.outputPerMillion];

  if (
    !model.id ||
    !model.name ||
    prices.some((value) => !Number.isFinite(value) || value < 0)
  ) {
    throw new Error(`Invalid pricing data for model: ${model.id || "unknown"}`);
  }

  if (![1, 2, 3].includes(model.tier)) {
    throw new Error(`Invalid quality tier for model: ${model.id}`);
  }

  for (const multiplier of [
    model.cacheReadMultiplier,
    model.cacheWriteMultiplier,
    model.batchDiscount,
  ]) {
    if (
      multiplier !== undefined &&
      (!Number.isFinite(multiplier) || multiplier < 0)
    ) {
      throw new Error(`Invalid discount data for model: ${model.id}`);
    }
  }

  if (model.batchDiscount !== undefined && model.batchDiscount > 1) {
    throw new Error(`Batch discount cannot exceed 1: ${model.id}`);
  }
}

function validateWorkload(workload: WorkloadInput): void {
  const nonNegativeValues = [
    workload.requestsPerMonth,
    workload.inputTokens,
    workload.outputTokens,
  ];

  if (
    nonNegativeValues.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error("Workload volumes must be finite and non-negative.");
  }

  const shares = [
    workload.repeatedPrefixShare,
    workload.batchEligibleShare,
    workload.easyRequestShare,
    workload.cacheHitRate ?? 0,
  ];

  if (
    shares.some(
      (value) => !Number.isFinite(value) || value < 0 || value > 1
    )
  ) {
    throw new Error("Workload shares must be between 0 and 1.");
  }

  if (![1, 2, 3].includes(workload.minimumQuality)) {
    throw new Error("Minimum quality must be 1, 2, or 3.");
  }
}

function calculateRawCost(
  model: ModelPrice,
  requests: number,
  inputTokens: number,
  outputTokens: number
): number {
  return (
    (requests *
      (inputTokens * model.inputPerMillion +
        outputTokens * model.outputPerMillion)) /
    PER_MILLION
  );
}

/** Calculates caching savings only when a cache-hit rate is explicitly provided. */
function calculateCachedCost(
  model: ModelPrice,
  requests: number,
  workload: WorkloadInput
): number {
  const baseCost = calculateRawCost(
    model,
    requests,
    workload.inputTokens,
    workload.outputTokens
  );

  const hitRate = workload.cacheHitRate ?? 0;
  const prefixShare = workload.repeatedPrefixShare;

  if (
    hitRate === 0 ||
    prefixShare === 0 ||
    model.cacheReadMultiplier === undefined
  ) {
    return baseCost;
  }

  const writeMultiplier = model.cacheWriteMultiplier ?? 1;

  const originalPrefixCost =
    (requests *
      workload.inputTokens *
      prefixShare *
      model.inputPerMillion) /
    PER_MILLION;

  const cachedPrefixCost =
    originalPrefixCost *
    (hitRate * model.cacheReadMultiplier +
      (1 - hitRate) * writeMultiplier);

  return baseCost - originalPrefixCost + cachedPrefixCost;
}


function calculateOptimizedSegment(
  model: ModelPrice,
  requests: number,
  workload: WorkloadInput
): number {
  const cachedCost = calculateCachedCost(model, requests, workload);

  // Gemini prompt caching and batch discounts should not be stacked.
  if (model.provider === "Google Gemini") {
    return cachedCost;
  }

  const batchShare = workload.batchEligibleShare;
  const batchDiscount = model.batchDiscount ?? 0;

  return cachedCost * (1 - batchShare * batchDiscount);
}


export function calculateWorkload(
  workload: WorkloadInput,
  catalog: ModelPrice[]
): CostBreakdown {
  validateWorkload(workload);

  if (catalog.length === 0) {
    throw new Error("Model catalog is empty.");
  }

  catalog.forEach(validateModel);

  const current = catalog.find(
    (model) => model.id === workload.currentModelId
  );

  if (!current) {
    throw new Error(`Current model not found: ${workload.currentModelId}`);
  }

  const eligibleModels = catalog.filter(
    (model) =>
      model.provider === current.provider &&
      model.tier >= workload.minimumQuality
  );

  if (eligibleModels.length === 0) {
    throw new Error("No models meet the selected minimum quality.");
  }

  const currentCost = calculateRawCost(
    current,
    workload.requestsPerMonth,
    workload.inputTokens,
    workload.outputTokens
  );

  const recommended = eligibleModels
    .map((model) => ({
      model,
      cost: calculateRawCost(
        model,
        workload.requestsPerMonth,
        workload.inputTokens,
        workload.outputTokens
      ),
    }))
    .sort((a, b) => a.cost - b.cost)[0].model;

  const afterDowngrade = calculateRawCost(
    recommended,
    workload.requestsPerMonth,
    workload.inputTokens,
    workload.outputTokens
  );

  const afterCaching = calculateCachedCost(
    recommended,
    workload.requestsPerMonth,
    workload
  );
const afterBatch =
  recommended.provider === "Google Gemini"
    ? afterCaching
    : afterCaching *
      (1 -
        workload.batchEligibleShare *
          (recommended.batchDiscount ?? 0));

  let afterRouting = afterBatch;

  const routingAllowed = [
    "classification",
    "summarisation",
  ].includes(workload.task);

  const easyShare = routingAllowed ? workload.easyRequestShare : 0;

  const recommendedUnitCost =
    workload.inputTokens * recommended.inputPerMillion +
    workload.outputTokens * recommended.outputPerMillion;

  const smallModel = catalog
    .filter((model) => {
      if (
        model.id === recommended.id ||
        model.provider !== current.provider ||
        model.tier < workload.minimumQuality
      ) {
        return false;
      }

      const candidateUnitCost =
        workload.inputTokens * model.inputPerMillion +
        workload.outputTokens * model.outputPerMillion;

      return candidateUnitCost < recommendedUnitCost;
    })
    .sort((a, b) => {
      const costA =
        workload.inputTokens * a.inputPerMillion +
        workload.outputTokens * a.outputPerMillion;

      const costB =
        workload.inputTokens * b.inputPerMillion +
        workload.outputTokens * b.outputPerMillion;

      return costA - costB;
    })[0];

  if (smallModel && easyShare > 0) {
    const mainRequests =
      workload.requestsPerMonth * (1 - easyShare);

    const easyRequests =
      workload.requestsPerMonth * easyShare;

    const mainCost = calculateOptimizedSegment(
      recommended,
      mainRequests,
      workload
    );

    const easyCost = calculateOptimizedSegment(
      smallModel,
      easyRequests,
      workload
    );

    afterRouting = mainCost + easyCost;
  }

  const finalCost = afterRouting;
  const committedCapacitySavings = 0;

  const leverSavings = {
    downgrade: currentCost - afterDowngrade,
    caching: afterDowngrade - afterCaching,
    batch: afterCaching - afterBatch,
    routing: afterBatch - afterRouting,
    committedCapacity: committedCapacitySavings,
  };

  return {
    workloadId: workload.id,
    currentModel: current.name,
    recommendedModel: recommended.name,
    currentCost: roundMoney(currentCost),
    afterDowngrade: roundMoney(afterDowngrade),
    afterCaching: roundMoney(afterCaching),
    afterBatch: roundMoney(afterBatch),
    afterRouting: roundMoney(afterRouting),
    finalCost: roundMoney(finalCost),
    savings: roundMoney(currentCost - finalCost),
    savingsPercent:
      currentCost > 0
        ? roundMoney(((currentCost - finalCost) / currentCost) * 100)
        : 0,
    leverSavings: {
      downgrade: roundMoney(leverSavings.downgrade),
      caching: roundMoney(leverSavings.caching),
      batch: roundMoney(leverSavings.batch),
      routing: roundMoney(leverSavings.routing),
      committedCapacity: 0,
    },
    explanation: [
      "Model selection chooses the lowest-cost catalog model that meets the minimum quality tier.",
      "Caching uses the supplied cache-hit rate and repeated-prefix share. No cache savings are assumed when the hit rate is zero or unknown.",
      "Batch savings apply only to the declared eligible request share and the selected model's configured batch discount.",
      "Routing applies only to classification and summarisation workloads, and only to models meeting the minimum quality tier.",
      "No committed-capacity discount is assumed without a confirmed pricing agreement.",
    ],
  };
}

export function calculatePortfolio(
  workloads: WorkloadInput[],
  catalog: ModelPrice[]
) {
  const lines = workloads.map((workload) =>
    calculateWorkload(workload, catalog)
  );

  const currentMonthlySpend = lines.reduce(
    (total, line) => total + line.currentCost,
    0
  );

  const optimizedMonthlySpend = lines.reduce(
    (total, line) => total + line.finalCost,
    0
  );

  const monthlySavings = lines.reduce(
    (total, line) => total + line.savings,
    0
  );

  return {
    lines,
    currentMonthlySpend: roundMoney(currentMonthlySpend),
    optimizedMonthlySpend: roundMoney(optimizedMonthlySpend),
    monthlySavings: roundMoney(monthlySavings),
    annualSavings: roundMoney(monthlySavings * 12),
    totalSavingsPercent:
      currentMonthlySpend > 0
        ? roundMoney((monthlySavings / currentMonthlySpend) * 100)
        : 0,
  };
}

export function getTopModelAlternatives(
  workload: WorkloadInput,
  catalog: ModelPrice[],
  limit = 3
) {
  validateWorkload(workload);

  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Limit must be a positive integer.");
  }

  if (catalog.length === 0) {
    throw new Error("Model catalog is empty.");
  }

  catalog.forEach(validateModel);

  const current = catalog.find(
    (model) => model.id === workload.currentModelId
  );

  if (!current) {
    throw new Error(
      `Current model not found: ${workload.currentModelId}`
    );
  }

  const currentCost = calculateRawCost(
    current,
    workload.requestsPerMonth,
    workload.inputTokens,
    workload.outputTokens
  );

  return catalog
    .filter(
      (model) =>
        model.provider === current.provider &&
        model.tier >= workload.minimumQuality
    )
    .map((model) => {
      const monthlyCost = calculateRawCost(
        model,
        workload.requestsPerMonth,
        workload.inputTokens,
        workload.outputTokens
      );

      return {
        id: model.id,
        name: model.name,
        provider: model.provider,
        tier: model.tier,
        monthlyCost: roundMoney(monthlyCost),
        monthlySavings: roundMoney(currentCost - monthlyCost),
        savingsPercent:
          currentCost > 0
            ? roundMoney(
                ((currentCost - monthlyCost) / currentCost) * 100
              )
            : 0,
        isCurrent: model.id === current.id,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, limit);
}
