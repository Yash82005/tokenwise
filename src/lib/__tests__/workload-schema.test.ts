import { describe, expect, it } from "vitest";
import {
  workloadSchema,
  workloadIntakeSchema,
} from "../workload-schema";

const validWorkload = {
  id: "1",
  name: "Customer support chatbot",
  currentModelId: "gpt-5.4",
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat" as const,
  minimumQuality: 1 as const,
  repeatedPrefixShare: 0.5,
  batchEligibleShare: 0.2,
  easyRequestShare: 0.3,
};

describe("workload validation", () => {
  it("accepts a valid workload", () => {
    expect(workloadSchema.safeParse(validWorkload).success).toBe(true);
  });

  it("rejects negative request volume", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        requestsPerMonth: -1,
      }).success
    ).toBe(false);
  });

  it("rejects shares greater than 1", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        repeatedPrefixShare: 1.5,
      }).success
    ).toBe(false);
  });

  it("rejects an unsupported task type", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        task: "translation",
      }).success
    ).toBe(false);
  });

  it("rejects an empty workload name", () => {
    expect(
      workloadSchema.safeParse({
        ...validWorkload,
        name: " ",
      }).success
    ).toBe(false);
  });
});

describe("AI intake validation", () => {
  it("accepts valid extracted workload details", () => {
    const intake = {
      name: "Support assistant",
      provider: "OpenAI",
      modelName: "GPT-5.4",
      requestsPerMonth: 10000,
      inputTokens: 1000,
      outputTokens: 300,
      task: "chat" as const,
      minimumQuality: 1 as const,
      repeatedPrefixShare: 0.4,
      batchEligibleShare: 0.1,
      easyRequestShare: 0.2,
    };

    expect(workloadIntakeSchema.safeParse(intake).success).toBe(true);
  });

  it("rejects invalid extracted shares", () => {
    const intake = {
      name: "Support assistant",
      provider: "OpenAI",
      modelName: "GPT-5.4",
      requestsPerMonth: 10000,
      inputTokens: 1000,
      outputTokens: 300,
      task: "chat" as const,
      minimumQuality: 1 as const,
      repeatedPrefixShare: 1.2,
      batchEligibleShare: 0.1,
      easyRequestShare: 0.2,
    };

    expect(workloadIntakeSchema.safeParse(intake).success).toBe(false);
  });
});